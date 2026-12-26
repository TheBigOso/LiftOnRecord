/**
 * The Developer panel's server adapter (server wave 2, stream s11; GYM-43, GYM-77, GYM-184, GYM-185).
 *
 * Loaded only in server builds: developer/store.ts reaches it through
 *   process.env.EXPO_PUBLIC_USE_SERVER === '1' ? require('./server') : null
 * and every call here checks isServerOn() again, so a server build with a half-filled .env keeps the stand-in.
 *
 * Api (every route needs a developer with two-step sign in: 403 needs_two_factor, 403 not_developer):
 *   GET /v1/dev/tickets?limit=20, POST /v1/dev/tickets/draft, POST /v1/dev/tickets (client_id, reused when the
 *   same ticket is sent again after a failure worth retrying, so GitHub gets one issue), GET /v1/dev/costs.
 * Supabase functions (owner only for grant and remove, which also need two-step sign in):
 *   developer_list(), grant_developer(target), remove_developer(target), my_friends() plus profile_cards for
 *   the friend names.
 *
 * Every call answers { ok: true, ... } or { ok: false, code, line, needsTwoFactor }. needsTwoFactor sends the
 * person to the two-step sign in step (stream s6).
 *
 * Nothing here imports React Native, so node unit tests (developer/server.test.ts) load it with a fake fetch and
 * a fake Supabase. Imports stay relative for the same reason.
 */

import { ApiError, fetchApi as appFetchApi } from '../server/api';
import type {
  ApiErrorCode,
  DevCosts,
  DevTicket,
  DevTicketCreateRequest,
  DevTicketCreated,
  DevTicketDraft,
  DevTicketDraftRequest,
  DevTicketList,
} from '../server/contracts';
import { API_PATHS } from '../server/contracts';

import type { Draft } from './draft';
import type { Developer, Ticket, TicketKind, TicketStatus } from './stand-in';

/** For the node unit test (server.test.ts may import only this file, check-sync.py step 2). */
export { createApi } from '../server/api';

type RpcError = { message: string; hint?: string; code?: string } | null;

/** The parts of a Supabase client this adapter uses. */
export type SupabaseLike = {
  rpc(fn: string, args?: Record<string, unknown>): PromiseLike<{ data: unknown; error: RpcError }>;
  from(table: string): {
    select(columns: string): {
      in(column: string, values: string[]): PromiseLike<{ data: unknown[] | null; error: RpcError }>;
    };
  };
};

type FetchApi = <T>(path: string, init?: { method?: 'GET' | 'POST' | 'DELETE'; body?: unknown; clientId?: string }) => Promise<T>;

export type DeveloperServerParts = {
  fetchApi: FetchApi;
  supabase: () => SupabaseLike | null;
  isOn: () => boolean;
  newId: () => string;
};

export type Failure = { ok: false; code: ApiErrorCode | string; line: string; needsTwoFactor: boolean };
export type Answer<T> = ({ ok: true } & T) | Failure;

export const twoFactorLine = 'Turn on two-step sign in to use the Developer panel.';
export const notDeveloperLine = 'This account does not have developer status.';
export const notOwnerLine = 'Only the owner can give or remove developer status.';
export const ownerProtectedLine = 'The owner can never be removed.';
export const notFriendLine = 'Developer status can only be given to a friend.';
export const offlineLine = 'No connection. Nothing was sent. Try again when you are back online.';
export const notSetUpLine = 'The Developer panel server is not set up in this build yet.';
export const signInLine = 'Sign in again to use the Developer panel.';
export const busyLine = 'The server is busy. Nothing was lost. Try again in a minute.';
export const failedLine = 'That did not work. Try again.';

/** The plain words for each refusal code (api error codes and the hints the Supabase functions raise). */
export function lineFor(code: string): string {
  switch (code) {
    case 'needs_two_factor':
      return twoFactorLine;
    case 'not_developer':
      return notDeveloperLine;
    case 'not_owner':
      return notOwnerLine;
    case 'owner_protected':
      return ownerProtectedLine;
    case 'not_friend':
      return notFriendLine;
    case 'offline':
      return offlineLine;
    case 'not_configured':
    case 'not_implemented':
      return notSetUpLine;
    case 'unauthorized':
      return signInLine;
    case 'unavailable':
    case 'coach_busy':
      return busyLine;
    default:
      return failedLine;
  }
}

function failure(code: string): Failure {
  return { ok: false, code, line: lineFor(code), needsTwoFactor: code === 'needs_two_factor' };
}

function apiFailure(error: unknown): Failure {
  return failure(error instanceof ApiError ? error.code : 'internal');
}

/** A Supabase function error: the hint carries the code (see supabase/migrations/1040_account_roles.sql). */
function rpcFailure(error: NonNullable<RpcError>): Failure {
  const known = ['needs_two_factor', 'not_developer', 'not_owner', 'owner_protected', 'not_friend', 'no_profile'];
  if (error.hint && known.includes(error.hint)) return failure(error.hint);
  if (/fetch|network|offline/i.test(error.message)) return failure('offline');
  return failure('internal');
}

const KIND_TO_SERVER: Record<TicketKind, string> = { Bug: 'bug', Change: 'change', 'New idea': 'new_idea' };
const KIND_FROM_SERVER: Record<string, TicketKind> = { bug: 'Bug', change: 'Change', new_idea: 'New idea' };
const STATUS_FROM_SERVER: Record<string, TicketStatus> = { open: 'Open', in_progress: 'In progress', done: 'Done' };

export function kindToServer(kind: TicketKind): string {
  return KIND_TO_SERVER[kind];
}

export function kindFromServer(kind: string | null | undefined): TicketKind | undefined {
  return kind ? KIND_FROM_SERVER[kind] : undefined;
}

/** "GYM-208" from 208 or from "GYM-208". */
export function ticketNumber(number: number | string): string {
  return typeof number === 'string' && number.startsWith('GYM-') ? number : `GYM-${number}`;
}

/** An api ticket in the panel's shape. */
export function ticketFrom(row: DevTicket): Ticket {
  return {
    number: ticketNumber(row.number),
    title: row.title,
    status: STATUS_FROM_SERVER[row.status] ?? 'Open',
    description: '',
    kind: kindFromServer(row.kind),
    attachedScreen: row.attached_screen,
  };
}

export type ServerDeveloper = Developer & { id: string };
export type ServerFriend = { id: string; name: string };

function nameOf(profileName: unknown, tag: unknown): string {
  const name = String(profileName ?? '').trim() || 'Someone';
  const number = Number(tag);
  return Number.isFinite(number) && tag !== null && tag !== undefined ? `${name}#${String(number).padStart(4, '0')}` : name;
}

export function createDeveloperServer(parts: DeveloperServerParts) {
  /** The last ticket that failed for a reason worth retrying, with the client_id it was sent under. */
  let pending: { key: string; clientId: string } | null = null;
  const RETRYABLE = ['offline', 'unavailable', 'internal', 'coach_busy'];

  const db = () => (parts.isOn() ? parts.supabase() : null);

  return {
    isOn: () => parts.isOn(),

    /** The client_id the next send of the same ticket would use (tests read it). */
    pendingClientId: () => pending?.clientId ?? null,

    async tickets(limit = 20): Promise<Answer<{ tickets: Ticket[]; nextNumber: number }>> {
      try {
        const list = await parts.fetchApi<DevTicketList>(`${API_PATHS.devTickets}?limit=${limit}`);
        return { ok: true, tickets: list.tickets.map(ticketFrom), nextNumber: list.next_number };
      } catch (error) {
        return apiFailure(error);
      }
    },

    async draft(text: string, attachedScreen: string | null): Promise<Answer<{ draft: Draft }>> {
      const body: DevTicketDraftRequest = { text: text.trim() };
      if (attachedScreen) body.attached_screen = attachedScreen;
      try {
        const reply = await parts.fetchApi<DevTicketDraft>(API_PATHS.devTicketDraft, { method: 'POST', body });
        const kind = kindFromServer(reply.kind) ?? 'Change';
        // The api sends no layer: the panel leaves that line out.
        return { ok: true, draft: { title: reply.title, description: reply.description, kind, layer: '' } };
      } catch (error) {
        return apiFailure(error);
      }
    },

    async create(ticket: { title: string; description: string; kind: TicketKind; attachedScreen: string | null }): Promise<
      Answer<{ number: string; url: string }>
    > {
      const key = JSON.stringify([ticket.title.trim(), ticket.description.trim(), ticket.kind, ticket.attachedScreen]);
      const clientId = pending && pending.key === key ? pending.clientId : parts.newId();
      const body: DevTicketCreateRequest = {
        client_id: clientId,
        title: ticket.title.trim(),
        description: ticket.description.trim(),
        kind: kindToServer(ticket.kind),
      };
      if (ticket.attachedScreen) body.attached_screen = ticket.attachedScreen;
      try {
        const reply = await parts.fetchApi<DevTicketCreated>(API_PATHS.devTickets, { method: 'POST', body, clientId });
        pending = null;
        return { ok: true, number: ticketNumber(reply.number), url: reply.url };
      } catch (error) {
        const result = apiFailure(error);
        pending = RETRYABLE.includes(result.code) ? { key, clientId } : null;
        return result;
      }
    },

    async costs(days = 30): Promise<Answer<{ costs: DevCosts }>> {
      try {
        const costs = await parts.fetchApi<DevCosts>(`${API_PATHS.devCosts}?days=${days}`);
        return { ok: true, costs };
      } catch (error) {
        return apiFailure(error);
      }
    },

    /** Who has developer status, the owner first. */
    async developers(): Promise<Answer<{ developers: ServerDeveloper[] }>> {
      const supabase = db();
      if (!supabase) return failure('not_configured');
      const { data, error } = await supabase.rpc('developer_list');
      if (error) return rpcFailure(error);
      const rows = (data as Record<string, unknown>[] | null) ?? [];
      return {
        ok: true,
        developers: rows.map((row) => ({
          id: String(row.user_id),
          name: nameOf(row.profile_name, row.tag_number),
          owner: row.role === 'owner',
        })),
      };
    },

    /** The signed-in person's friends who do not have developer status yet (for Give developer status). */
    async friendsWithoutStatus(developerIds: string[]): Promise<Answer<{ friends: ServerFriend[] }>> {
      const supabase = db();
      if (!supabase) return failure('not_configured');
      const { data, error } = await supabase.rpc('my_friends');
      if (error) return rpcFailure(error);
      const ids = ((data as Record<string, unknown>[] | null) ?? [])
        .filter((row) => row.state === 'friend')
        .map((row) => String(row.other_id))
        .filter((id) => !developerIds.includes(id));
      if (ids.length === 0) return { ok: true, friends: [] };
      const cards = await supabase.from('profile_cards').select('id, profile_name, tag_number').in('id', ids);
      if (cards.error) return rpcFailure(cards.error);
      const byId = new Map(((cards.data as Record<string, unknown>[] | null) ?? []).map((row) => [String(row.id), row]));
      return {
        ok: true,
        friends: ids.map((id) => ({ id, name: nameOf(byId.get(id)?.profile_name, byId.get(id)?.tag_number) })),
      };
    },

    async grant(userId: string): Promise<Answer<object>> {
      const supabase = db();
      if (!supabase) return failure('not_configured');
      const { error } = await supabase.rpc('grant_developer', { target: userId });
      return error ? rpcFailure(error) : { ok: true };
    },

    async remove(userId: string): Promise<Answer<object>> {
      const supabase = db();
      if (!supabase) return failure('not_configured');
      const { error } = await supabase.rpc('remove_developer', { target: userId });
      return error ? rpcFailure(error) : { ok: true };
    },
  };
}

export type DeveloperServer = ReturnType<typeof createDeveloperServer>;

let shared: DeveloperServer | null = null;

/** The app's developer adapter: the real fetchApi, the one Supabase client and the build's switch. */
export function developerServer(): DeveloperServer {
  if (shared) return shared;
  // Loaded here, not at the top, so node unit tests can load this file without the app's client.
  /* eslint-disable @typescript-eslint/no-require-imports */
  const { getSupabase } = require('../server/client') as typeof import('../server/client');
  const { isServerOn } = require('../server/switch') as typeof import('../server/switch');
  const { newId } = require('../sync/ids') as typeof import('../sync/ids');
  /* eslint-enable @typescript-eslint/no-require-imports */
  shared = createDeveloperServer({
    fetchApi: appFetchApi as FetchApi,
    supabase: () => getSupabase() as unknown as SupabaseLike | null,
    isOn: isServerOn,
    newId,
  });
  return shared;
}
