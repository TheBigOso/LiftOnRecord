/**
 * Workout settings against the server, as plain functions with the client and the sync engine passed in
 * (server wave 2, stream s8; GYM-38.3, GYM-89.5, GYM-180, GYM-181, GYM-183, GYM-195). ./server.ts wires them to the
 * real Supabase client; adapter.test.ts drives them with a fake one. Types only from the sync layer, so this file
 * adds no server code to a bundle by itself.
 *
 * - Save calls save_workout_settings(new_goal, new_style) (1060): the server fills the standard sets and reps from
 *   a new style. With no connection the same goal and style are written through the sync engine instead, so the
 *   outbox sends them when the signal is back, and the screen says "Not saved: no connection" (GYM-181).
 * - The person's row also carries use_last_time and use_standard (s1's 10000, GYM-89.5); loading reads them.
 * - Goal and style keys: the app writes them with hyphens, the database with underscores. A goal the database
 *   does not know is sent as muscle_size and logged (pending Ryan, server wave 2 plan part 8).
 */

import type { SyncEngine } from '../sync/engine';

import type { GoalKey, StyleKey } from './options';

export type DbGoal = 'strength' | 'endurance' | 'hiit' | 'one_rep_max' | 'muscle_size';
export type DbStyle = 'straight' | 'pyramid' | 'reverse_pyramid' | 'five_by_five' | 'drop' | 'super';

const GOALS: Record<string, DbGoal> = {
  strength: 'strength',
  endurance: 'endurance',
  hiit: 'hiit',
  'one-rep-max': 'one_rep_max',
  'muscle-size': 'muscle_size',
};

const STYLES: Record<string, DbStyle> = {
  straight: 'straight',
  pyramid: 'pyramid',
  'reverse-pyramid': 'reverse_pyramid',
  'five-by-five': 'five_by_five',
  drop: 'drop',
  super: 'super',
};

/** The database goal for an app goal. Unmapped goals go as muscle_size, with a log line (pending Ryan). */
export function goalToDb(goal: string, log: (text: string) => void = console.warn): DbGoal {
  const mapped = GOALS[goal];
  if (mapped) return mapped;
  log(`Workout settings: goal "${goal}" has no server key yet; sent as muscle_size (pending Ryan).`);
  return 'muscle_size';
}

export function styleToDb(style: string): DbStyle | null {
  return STYLES[style] ?? null;
}

export function goalFromDb(goal: unknown): GoalKey | null {
  const found = Object.entries(GOALS).find(([, db]) => db === goal);
  return found ? (found[0] as GoalKey) : null;
}

export function styleFromDb(style: unknown): StyleKey | null {
  const found = Object.entries(STYLES).find(([, db]) => db === style);
  return found ? (found[0] as StyleKey) : null;
}

type Answer = { data: unknown; error: { message?: string; code?: string } | null; status?: number };

/** The parts of the Supabase client used here. */
export type SettingsClient = {
  rpc(fn: string, args?: Record<string, unknown>): PromiseLike<Answer>;
  from(table: string): {
    select(columns: string): { eq(column: string, value: string): { maybeSingle(): PromiseLike<Answer> } };
  };
};

export type ServerSettings = {
  goal: GoalKey | null;
  style: StyleKey | null;
  standardSets: number | null;
  standardReps: number | null;
  units: 'lb' | 'kg' | null;
  useLastTime: boolean | null;
  useStandard: boolean | null;
};

function noAnswer(answer: Answer): boolean {
  const status = answer.status ?? 0;
  return status === 0 || status >= 500 || status === 408 || status === 429;
}

function asNumber(value: unknown): number | null {
  const n = Number(value);
  return value === null || value === undefined || Number.isNaN(n) ? null : n;
}

function asBool(value: unknown): boolean | null {
  return typeof value === 'boolean' ? value : null;
}

/** The app's view of one workout_settings row (missing or unknown values are null: the app keeps its own). */
export function readSettingsRow(row: Record<string, unknown> | null | undefined): ServerSettings | null {
  if (!row) return null;
  return {
    goal: goalFromDb(row.goal),
    style: styleFromDb(row.style),
    standardSets: asNumber(row.standard_sets),
    standardReps: asNumber(row.standard_reps),
    units: row.units === 'kg' || row.units === 'lb' ? row.units : null,
    useLastTime: asBool(row.use_last_time),
    useStandard: asBool(row.use_standard),
  };
}

/** The person's row from the server; null when they have none yet or the server could not be reached. */
export async function loadSettings(client: SettingsClient, userId: string): Promise<ServerSettings | null> {
  try {
    const answer = await client.from('workout_settings').select('*').eq('user_id', userId).maybeSingle();
    if (answer.error) return null;
    return readSettingsRow(answer.data as Record<string, unknown> | null);
  } catch {
    return null;
  }
}

export type SaveResult =
  /** The server saved it; its row is given back (with the standard it filled in). */
  | { status: 'saved'; settings: ServerSettings | null }
  /** No connection: kept in the outbox, sent when the signal is back. The screen says "Not saved: no connection". */
  | { status: 'queued' }
  /** The server refused it (it will refuse it again). */
  | { status: 'refused'; message: string };

/**
 * Save (GYM-181): save_workout_settings when there is a signal; otherwise the same goal and style go into the
 * outbox through the person's workout_settings row (newest change wins), with the style's standard when the style
 * changed, the way the server would fill it (GYM-183).
 */
export async function saveSettings(
  client: SettingsClient,
  engine: SyncEngine,
  table: string,
  userId: string,
  choice: { goal: GoalKey; style: StyleKey; styleChanged: boolean; standard: { sets: number; reps: number } },
  online: boolean
): Promise<SaveResult> {
  const goal = goalToDb(choice.goal);
  const style = styleToDb(choice.style);
  if (!style) return { status: 'refused', message: `Unknown style: ${choice.style}` };
  const queue = async (): Promise<SaveResult> => {
    const row: Record<string, unknown> = { id: userId, user_id: userId, goal, style };
    if (choice.styleChanged) {
      row.standard_sets = choice.standard.sets;
      row.standard_reps = choice.standard.reps;
    }
    await engine.write(table, row);
    return { status: 'queued' };
  };
  if (!online) return queue();
  let answer: Answer;
  try {
    answer = await client.rpc('save_workout_settings', { new_goal: goal, new_style: style });
  } catch {
    return queue();
  }
  if (!answer.error) {
    const row = (Array.isArray(answer.data) ? answer.data[0] : answer.data) as Record<string, unknown> | null;
    return { status: 'saved', settings: readSettingsRow(row) };
  }
  if (noAnswer(answer)) return queue();
  return { status: 'refused', message: answer.error.message ?? 'Not saved' };
}
