/**
 * Saved workouts on the sync engine (server wave 2, stream s8; GYM-125 to GYM-128, GYM-141, GYM-177, GYM-192,
 * GYM-201). src/pick/saved/server.ts calls these once the server switch is on; until then the stand-in store
 * in src/pick/saved/saved-store.ts stays and nothing here runs.
 *
 * Tables (supabase/migrations/2030_saved_workouts.sql, plus s1's 10000 block for deleted_at):
 * - saved_workouts: one row per saved workout, id made on the phone. Remove sets removed_at (the server puts in its
 *   own clock); the row stays in Recently removed for 30 days and restore_saved_workout() brings it back.
 *   is_coach marks the one workout accepted from the AI coach.
 * - saved_workout_exercises: the exercises of a saved workout in order (key saved_workout_id and exercise_id),
 *   sets as jsonb [{weight, reps, half, drop_set, warm_up?, seconds?}] in the saved workout's unit, and superset_group
 *   (GYM-915, migration 11915): exercises with the same number are a superset, so a saved superset loads back paired. An exercise taken out of a saved
 *   workout is marked with deleted_at (own-row update), so the removal reaches the person's other devices.
 *
 * Pure TypeScript with relative imports only, so the node unit test (domain-saved.test.ts) can drive it with a
 * fake Supabase.
 */

import type { SyncEngine } from './engine';
import { stableId } from './ids';
import { TABLES, fromServer } from './rules';
import type { Row } from './types';

export type SavedUnit = 'lb' | 'kg';

export type SavedSetInput = { weight: number; reps: number; half?: boolean; dropSet?: boolean; warmUp?: boolean; seconds?: number | null };

export type SavedWorkoutInput = {
  /** Made on the phone (a uuid), so a resend never makes a second row. */
  id: string;
  name: string;
  groups: string[];
  /** The person's day it was saved, YYYY-MM-DD. */
  savedOn: string;
  unit: SavedUnit;
  isCoach?: boolean;
  /** The finished workout it was saved from, if any (saving it twice keeps one copy on the server). */
  sourceSessionId?: string | null;
  /**
   * supersetGroup (GYM-915): exercises with the same number, 1 to 99, are done as a superset. Null takes an exercise
   * out of its superset; left out, the column is not sent at all.
   */
  exercises: { exerciseId: string; sets: SavedSetInput[]; supersetGroup?: number | null }[];
};

/** A saved workout as the device knows it, with its live exercises in order. */
export type SavedWorkoutRead = {
  id: string;
  name: string;
  groups: string[];
  savedOn: string;
  unit: SavedUnit;
  isCoach: boolean;
  removedAt: string | null;
  updatedAt: string;
  exercises: {
    exerciseId: string;
    sets: { weight: number; reps: number; half: boolean; dropSet: boolean; warmUp: boolean; seconds: number | null }[];
    /** The superset the exercise belongs to (GYM-915), null when none. */
    supersetGroup: number | null;
  }[];
};

/** A row of Recently removed workouts (GYM-201). */
export type RemovedRead = SavedWorkoutRead & { removedAt: string; daysLeft: number };

/** The device id of a saved_workout_exercises row (see TableShape.key in rules.ts). */
export function savedExerciseId(savedWorkoutId: string, exerciseId: string) {
  return stableId(`${savedWorkoutId}/${exerciseId}`);
}

const EXERCISE_ID = /^[a-z0-9][a-z0-9-]{0,99}$/;
const round1 = (value: number) => Math.round(value * 10) / 10;
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** Up to 20 set rows per saved exercise (training_valid_saved_sets, migration 11915; GYM-915, was 10). */
export const MAX_SAVED_SETS = 20;

/**
 * The sets as the server accepts them (training_valid_saved_sets, 2030 and 11915): 1 to 20 rows, weight 0 to 9999 and
 * reps 1 to 999 with one decimal, only the last row a half set. warm_up is written only on a warm-up row and seconds
 * only with a whole number 1 to 3600, so rows without them look exactly as before. Returns null when nothing is left.
 */
export function cleanSavedSets(sets: SavedSetInput[]): Row[] | null {
  const kept = sets.filter((set) => Number.isFinite(set.weight) && Number.isFinite(set.reps)).slice(0, MAX_SAVED_SETS);
  if (kept.length === 0) return null;
  return kept.map((set, index) => {
    const seconds = set.seconds == null || !Number.isFinite(set.seconds) ? null : Math.round(set.seconds);
    return {
      weight: round1(clamp(set.weight, 0, 9999)),
      reps: round1(clamp(set.reps, 1, 999)),
      half: !!set.half && index === kept.length - 1,
      drop_set: !!set.dropSet,
      ...(set.warmUp ? { warm_up: true } : {}),
      ...(seconds !== null && seconds >= 1 && seconds <= 3600 ? { seconds } : {}),
    };
  }) as unknown as Row[];
}

/** A superset number as saved_workout_exercises.superset_group takes it: a whole number 1 to 99, else null. */
export function cleanSupersetGroup(value: number | null | undefined): number | null {
  if (value == null || !Number.isInteger(value) || value < 1 || value > 99) return null;
  return value;
}

/** The live exercise rows of one saved workout on this device, in order. */
async function exerciseRows(engine: SyncEngine, savedWorkoutId: string): Promise<Row[]> {
  return (await engine.rows(TABLES.savedWorkoutExercises))
    .filter((row) => row.saved_workout_id === savedWorkoutId && !row.deleted_at)
    .sort((a, b) => Number(a.position) - Number(b.position));
}

/**
 * Save as a workout (GYM-141, GYM-192) or an accepted coach workout (GYM-177): the workout row first, then its
 * exercises in order. Saving the same id again changes it in place: exercises no longer in it get deleted_at.
 * Exercises with nothing valid to save are left out (the server would refuse them).
 */
export async function saveSavedWorkout(engine: SyncEngine, userId: string, input: SavedWorkoutInput): Promise<Row> {
  const workout = await engine.write(TABLES.savedWorkouts, {
    id: input.id,
    user_id: userId,
    name: input.name.trim().slice(0, 80),
    groups: input.groups.slice(0, 20),
    saved_on: input.savedOn,
    unit: input.unit,
    is_coach: !!input.isCoach,
    source_session_id: input.sourceSessionId ?? null,
    removed_at: null,
  });
  const keep: { exerciseId: string; sets: Row[]; group?: number | null }[] = [];
  for (const exercise of input.exercises) {
    const sets = cleanSavedSets(exercise.sets);
    if (!sets || !EXERCISE_ID.test(exercise.exerciseId) || keep.some((k) => k.exerciseId === exercise.exerciseId)) continue;
    keep.push({ exerciseId: exercise.exerciseId, sets, ...(exercise.supersetGroup === undefined ? {} : { group: cleanSupersetGroup(exercise.supersetGroup) }) });
  }
  const ids = new Set(keep.map((k) => k.exerciseId));
  for (const row of await exerciseRows(engine, input.id)) {
    if (!ids.has(String(row.exercise_id))) {
      await engine.write(TABLES.savedWorkoutExercises, { ...row, deleted_at: new Date().toISOString() });
    }
  }
  for (let position = 0; position < keep.length; position++) {
    await engine.write(TABLES.savedWorkoutExercises, {
      id: savedExerciseId(input.id, keep[position].exerciseId),
      saved_workout_id: input.id,
      exercise_id: keep[position].exerciseId,
      user_id: userId,
      position,
      sets: keep[position].sets,
      ...(keep[position].group === undefined ? {} : { superset_group: keep[position].group }),
      deleted_at: null,
    });
  }
  return workout;
}

/**
 * Remove (GYM-127): sets removed_at. The server replaces the time with its own clock and keeps the row in
 * Recently removed for 30 days. Never touches today's picks. Removing twice keeps the first time.
 */
export async function removeSavedWorkout(engine: SyncEngine, userId: string, id: string, at = Date.now()) {
  const current = await engine.row(TABLES.savedWorkouts, id);
  if (current?.removed_at) return current;
  return engine.write(TABLES.savedWorkouts, { id, user_id: userId, removed_at: new Date(at).toISOString() });
}

function readSets(value: unknown): SavedWorkoutRead['exercises'][number]['sets'] {
  const list = typeof value === 'string' ? (JSON.parse(value) as unknown) : value;
  if (!Array.isArray(list)) return [];
  return list.map((set: Record<string, unknown>) => ({
    weight: Number(set.weight ?? 0),
    reps: Number(set.reps ?? 0),
    half: set.half === true,
    dropSet: set.drop_set === true,
    warmUp: set.warm_up === true,
    seconds: typeof set.seconds === 'number' ? set.seconds : null,
  }));
}

async function readWorkout(engine: SyncEngine, row: Row): Promise<SavedWorkoutRead> {
  return {
    id: row.id,
    name: String(row.name ?? ''),
    groups: Array.isArray(row.groups) ? row.groups.map(String) : [],
    savedOn: String(row.saved_on ?? '').slice(0, 10),
    unit: row.unit === 'kg' ? 'kg' : 'lb',
    isCoach: row.is_coach === true,
    removedAt: row.removed_at ? String(row.removed_at) : null,
    updatedAt: String(row.updated_at ?? ''),
    exercises: (await exerciseRows(engine, row.id)).map((e) => ({
      exerciseId: String(e.exercise_id),
      sets: readSets(e.sets),
      supersetGroup: cleanSupersetGroup(e.superset_group == null ? null : Number(e.superset_group)),
    })),
  };
}

function newestFirst(a: SavedWorkoutRead, b: SavedWorkoutRead) {
  return b.savedOn.localeCompare(a.savedOn) || b.updatedAt.localeCompare(a.updatedAt);
}

/** The person's saved workouts on this device that are not removed, newest first. The coach row is among them. */
export async function savedWorkouts(engine: SyncEngine, userId: string): Promise<SavedWorkoutRead[]> {
  const rows = (await engine.rows(TABLES.savedWorkouts)).filter((row) => row.user_id === userId && !row.removed_at);
  const out: SavedWorkoutRead[] = [];
  for (const row of rows) out.push(await readWorkout(engine, row));
  return out.sort(newestFirst);
}

/** Brings both tables down from the server (the workouts first, so their exercises have a parent). */
export async function pullSaved(engine: SyncEngine) {
  const workouts = await engine.pull(TABLES.savedWorkouts);
  const exercises = await engine.pull(TABLES.savedWorkoutExercises);
  return { ok: workouts.ok && exercises.ok, error: workouts.error ?? exercises.error };
}

/** The parts of the Supabase client the two calls below use, so tests can pass a fake. */
export type RpcClient = {
  rpc(fn: string, args?: Record<string, unknown>): PromiseLike<{ data: unknown; error: { message?: string; code?: string } | null; status?: number }>;
};

/** Why a call failed: no connection (try again later) or refused (it will fail the same way again). */
export class SavedCallError extends Error {
  constructor(
    readonly reason: 'offline' | 'refused',
    message: string
  ) {
    super(message);
    this.name = 'SavedCallError';
  }
}

function failure(answer: { error: { message?: string; code?: string } | null; status?: number }): SavedCallError {
  const status = answer.status ?? 0;
  const text = answer.error?.message ?? 'failed';
  if (status === 0 || status >= 500 || status === 408 || status === 429) return new SavedCallError('offline', text);
  return new SavedCallError('refused', text);
}

const dayMs = 24 * 60 * 60 * 1000;

/**
 * Recently removed workouts (GYM-201) from recently_removed_workouts(), newest first, with their exercises from
 * this device. A workout removed on this device whose removal has not reached the server yet is listed too.
 */
export async function recentlyRemoved(client: RpcClient, engine: SyncEngine, userId: string, now = Date.now()): Promise<RemovedRead[]> {
  let answer: Awaited<ReturnType<RpcClient['rpc']>>;
  try {
    answer = await client.rpc('recently_removed_workouts');
  } catch (error) {
    throw new SavedCallError('offline', String(error));
  }
  if (answer.error) throw failure(answer);
  const out: RemovedRead[] = [];
  const seen = new Set<string>();
  for (const server of (answer.data ?? []) as Row[]) {
    const local = await engine.row(TABLES.savedWorkouts, String(server.id));
    const read = await readWorkout(engine, { ...(local ?? {}), ...server, id: String(server.id) });
    seen.add(read.id);
    out.push({ ...read, removedAt: String(server.removed_at), daysLeft: Number(server.days_left ?? 0) });
  }
  for (const row of await engine.rows(TABLES.savedWorkouts)) {
    if (row.user_id !== userId || !row.removed_at || seen.has(row.id)) continue;
    if (!(await engine.isPending(TABLES.savedWorkouts, row.id))) continue;
    const removedAt = String(row.removed_at);
    const daysLeft = Math.max(0, 30 - Math.floor((now - Date.parse(removedAt)) / dayMs));
    out.push({ ...(await readWorkout(engine, row)), removedAt, daysLeft });
  }
  return out.sort((a, b) => b.removedAt.localeCompare(a.removedAt));
}

/**
 * Restore from Recently removed (GYM-201) with restore_saved_workout(): back in the saved list with the same
 * exercises. The server decides whether it goes back to the coach row (only when that row is empty). The answer
 * replaces the device copy, then both tables are pulled. Needs a connection.
 */
export async function restoreSavedWorkout(client: RpcClient, engine: SyncEngine, id: string): Promise<SavedWorkoutRead> {
  // A removal still in the outbox must reach the server first, or its resend would remove the workout again.
  if (await engine.isPending(TABLES.savedWorkouts, id)) {
    // Send it now rather than at its next retry time: the person is waiting on Restore.
    for (const change of await engine.outbox.all()) {
      if (change.table === TABLES.savedWorkouts && change.rowId === id && change.state === 'waiting') {
        await engine.store.outboxPut({ ...change, nextTryAt: 0 });
      }
    }
    await engine.sync();
    if (await engine.isPending(TABLES.savedWorkouts, id)) throw new SavedCallError('offline', 'The removal has not reached the server yet');
  }
  let answer: Awaited<ReturnType<RpcClient['rpc']>>;
  try {
    answer = await client.rpc('restore_saved_workout', { p_id: id });
  } catch (error) {
    throw new SavedCallError('offline', String(error));
  }
  if (answer.error) throw failure(answer);
  const restored = (Array.isArray(answer.data) ? answer.data[0] : answer.data) as Row | null;
  if (!restored) throw new SavedCallError('refused', 'This workout cannot be restored');
  const row = fromServer(TABLES.savedWorkouts, restored);
  const local = await engine.row(TABLES.savedWorkouts, row.id);
  await engine.store.putRow(TABLES.savedWorkouts, { ...(local ?? {}), ...row });
  await pullSaved(engine);
  return readWorkout(engine, (await engine.row(TABLES.savedWorkouts, row.id)) ?? row);
}
