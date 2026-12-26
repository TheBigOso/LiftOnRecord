/**
 * The AI coach's server adapter (server wave 2, stream s11; GYM-19, GYM-79, GYM-178).
 *
 * Loaded only in server builds: coach/store.ts and coach/actions.ts reach it through
 *   process.env.EXPO_PUBLIC_USE_SERVER === '1' ? require('./server') : null
 * and every call here checks isServerOn() again, so a server build with a half-filled .env keeps the stand-in.
 *
 * - send: POST /v1/coach/messages through fetchApi with a client_id made on the phone. A message that failed
 *   for a reason worth retrying (no connection, coach busy, a server error) keeps its client_id, so sending the
 *   same words again reuses it and the server answers it once (the server keys the message by client_id).
 * - history: the person's own coach_messages rows (row rules let them read only their own), oldest first.
 * - messagesLeft: the coach_messages_left(on_day) function for today on the phone's calendar.
 * - lineFor: the plain words the screen shows for each refusal.
 *
 * Nothing here imports React Native, so node unit tests (coach/server.test.ts) load it with a fake fetch and a
 * fake Supabase. Imports stay relative for the same reason.
 */

import { ApiError, fetchApi as appFetchApi } from '../server/api';
import type { ApiErrorCode, CoachMessageRequest, CoachReply, SuggestedPlan } from '../server/contracts';
import { API_PATHS, COACH_MESSAGE_MAX } from '../server/contracts';

/** For the node unit test (server.test.ts may import only this file, check-sync.py step 2). */
export { createApi } from '../server/api';

/** The parts of a Supabase client this adapter uses (PostgREST select and rpc). */
export type SupabaseLike = {
  from(table: string): {
    select(columns: string): {
      order(column: string, options: { ascending: boolean }): {
        limit(count: number): PromiseLike<{ data: unknown[] | null; error: { message: string } | null }>;
      };
    };
  };
  rpc(fn: string, args?: Record<string, unknown>): PromiseLike<{ data: unknown; error: { message: string; hint?: string } | null }>;
};

type FetchApi = <T>(path: string, init?: { method?: 'GET' | 'POST' | 'DELETE'; body?: unknown; clientId?: string }) => Promise<T>;

export type CoachServerParts = {
  fetchApi: FetchApi;
  supabase: () => SupabaseLike | null;
  isOn: () => boolean;
  newId: () => string;
  /** Today on the phone's calendar, YYYY-MM-DD (the server counts the daily cap by the person's day). */
  today: () => string;
};

/** One saved line of the conversation, as the screen needs it. */
export type HistoryMessage = {
  id: string;
  from: 'me' | 'coach';
  text: string;
  suggestedPlan: SuggestedPlan | null;
  /** Coach replies only: the model and the cost in US cents (the cost line is for developers only). */
  model: string | null;
  costCents: number | null;
  createdAt: string;
};

export type SendResult =
  | { ok: true; reply: CoachReply }
  | {
      ok: false;
      code: ApiErrorCode;
      /** The words to show at the message box. */
      line: string;
      /** True when the typed words stay in the box (always, except an empty or too long message). */
      keepDraft: boolean;
      /** needs_pro: the screen opens Go Pro with ?from= the coach. */
      openGoPro: boolean;
      /** daily_limit: no more messages today. */
      limitReached: boolean;
    };

export const offlineLine = 'No connection. Your message is kept. Send it when you are back online.';
export const limitLine = "You have used all of today's messages. The AI coach can answer again tomorrow.";
export const busyLine = 'The AI coach is busy right now. Your message is kept and was not counted. Try again in a minute.';
export const needsProLine = 'The AI coach is part of Pro.';
export const notSetUpLine = 'The AI coach is not set up in this build yet.';
export const signInLine = 'Sign in again to talk to the AI coach.';
export const tooLongLine = `A message can hold up to ${COACH_MESSAGE_MAX} characters.`;
export const failedLine = 'Message not sent. Something went wrong on our side. Try again.';

/** The plain words for each error code the coach route can give. */
export function lineFor(code: ApiErrorCode): string {
  switch (code) {
    case 'offline':
      return offlineLine;
    case 'daily_limit':
      return limitLine;
    case 'coach_busy':
      return busyLine;
    case 'needs_pro':
      return needsProLine;
    case 'not_configured':
      return notSetUpLine;
    case 'unauthorized':
      return signInLine;
    case 'bad_request':
      return tooLongLine;
    default:
      return failedLine;
  }
}

/** Codes where the same message may be sent again and must keep its client_id. */
const RETRYABLE: ApiErrorCode[] = ['offline', 'coach_busy', 'unavailable', 'internal', 'not_implemented'];

function codeOf(error: unknown): ApiErrorCode {
  return error instanceof ApiError ? error.code : 'internal';
}

function num(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

/** The phone's calendar day, YYYY-MM-DD. */
export function localDay(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function createCoachServer(parts: CoachServerParts) {
  /** The last message that failed for a reason worth retrying, with the client_id it was sent under. */
  let pending: { text: string; clientId: string } | null = null;

  return {
    isOn: () => parts.isOn(),

    /** The client_id the next send of these words would use (tests and the store read it). */
    pendingClientId: () => pending?.clientId ?? null,

    async send(text: string, options: { about?: { exercise_id?: string; workout_name?: string }; critique?: boolean } = {}): Promise<SendResult> {
      const message = text.trim();
      if (message.length < 1 || message.length > COACH_MESSAGE_MAX) {
        return { ok: false, code: 'bad_request', line: message.length < 1 ? 'Type a message first.' : tooLongLine, keepDraft: true, openGoPro: false, limitReached: false };
      }
      const clientId = pending && pending.text === message ? pending.clientId : parts.newId();
      const body: CoachMessageRequest = { client_id: clientId, message };
      if (options.about && (options.about.exercise_id || options.about.workout_name)) body.about = options.about;
      if (options.critique) body.critique = true;
      try {
        const reply = await parts.fetchApi<CoachReply>(API_PATHS.coachMessages, { method: 'POST', body, clientId });
        pending = null;
        return { ok: true, reply };
      } catch (error) {
        const code = codeOf(error);
        pending = RETRYABLE.includes(code) ? { text: message, clientId } : null;
        return {
          ok: false,
          code,
          line: lineFor(code),
          keepDraft: true,
          openGoPro: code === 'needs_pro',
          limitReached: code === 'daily_limit',
        };
      }
    },

    /** The newest `limit` lines of the person's own conversation, oldest first. Empty when off or on error. */
    async history(limit = 50): Promise<HistoryMessage[]> {
      const supabase = parts.isOn() ? parts.supabase() : null;
      if (!supabase) return [];
      const { data, error } = await supabase
        .from('coach_messages')
        .select('id, role, body, suggested_plan, model, cost_cents, created_at')
        .order('created_at', { ascending: false })
        .limit(limit);
      if (error || !data) return [];
      return (data as Record<string, unknown>[])
        .map((row) => ({
          id: String(row.id),
          from: row.role === 'user' ? ('me' as const) : ('coach' as const),
          text: String(row.body ?? ''),
          suggestedPlan: (row.suggested_plan as SuggestedPlan | null) ?? null,
          model: typeof row.model === 'string' ? row.model : null,
          costCents: num(row.cost_cents),
          createdAt: String(row.created_at ?? ''),
        }))
        .reverse();
    },

    /** Messages left today, or null when off or the server could not say. */
    async messagesLeft(): Promise<number | null> {
      const supabase = parts.isOn() ? parts.supabase() : null;
      if (!supabase) return null;
      const { data, error } = await supabase.rpc('coach_messages_left', { on_day: parts.today() });
      if (error) return null;
      return num(data);
    },
  };
}

export type CoachServer = ReturnType<typeof createCoachServer>;

let shared: CoachServer | null = null;

/** The app's coach adapter: the real fetchApi, the one Supabase client and the build's switch. */
export function coachServer(): CoachServer {
  if (shared) return shared;
  // Loaded here, not at the top, so node unit tests can load this file without the app's client.
  /* eslint-disable @typescript-eslint/no-require-imports */
  const { getSupabase } = require('../server/client') as typeof import('../server/client');
  const { isServerOn } = require('../server/switch') as typeof import('../server/switch');
  const { newId } = require('../sync/ids') as typeof import('../sync/ids');
  /* eslint-enable @typescript-eslint/no-require-imports */
  shared = createCoachServer({
    fetchApi: appFetchApi as FetchApi,
    supabase: () => getSupabase() as unknown as SupabaseLike | null,
    isOn: isServerOn,
    newId,
    today: () => localDay(),
  });
  return shared;
}
