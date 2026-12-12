/**
 * Past workouts on the sync engine (GYM-912): a workout logged for a missed day, an edit to it, and removing it
 * (with Undo). src/past-workouts/server.ts calls these once the server switch is on; until then the device log in
 * src/past-workouts/store.ts stays and nothing here runs.
 *
 * Offline and no duplicates (CLAUDE.md): every row has an id made from the person and the workout's key
 * (stableId), so saving the same workout again, on a retry after a lost answer, or after the phone was offline for
 * days, changes the same rows and never adds a second workout. The outbox sends in the order changes were made, so
 * the session goes before its exercises and sets.
 *
 * Rows (supabase/migrations/2010, 9090):
 * - workout_sessions: status 'finished' on the person's day, started_at and finished_at at noon of that day (or now,
 *   when that is still to come today), so the server's logged_at window fits.
 * - session_exercises: the exercises in order; one taken off is marked deleted_at.
 * - set_logs: one row per set, done, logged_at at the session's start. A set that already has a time keeps it (the
 *   server never lets a checked set's time change). Sets past the end are marked deleted_at.
 * - Remove sets deleted_at on the session; Undo clears it.
 *
 * Pure TypeScript with relative imports only, so the node unit test (domain-past.test.ts) can run it.
 */

import { MAX_SETS, sessionExerciseId, setId } from './domain';
import type { SyncEngine } from './engine';
import { stableId } from './ids';
import { TABLES } from './rules';
import type { Row } from './types';

export type PastUnit = 'lb' | 'kg';

export type PastWorkoutInput = {
  /** The workout's key on the device ("logged-<id>"). */
  key: string;
  /** The person's day, YYYY-MM-DD. */
  day: string;
  name: string;
  groups: string[];
  unit: PastUnit;
  exercises: { id: string; sets: { weight: number; reps: number; half?: boolean }[] }[];
};

/** The server id of a past workout: the same on every save, every retry and every device. */
export function pastSessionId(userId: string, key: string) {
  return stableId(`past/${userId}/${key}`);
}

const round1 = (value: number) => Math.round(value * 10) / 10;
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** Noon on the person's day on this phone, or now when that is still to come. */
export function pastStart(day: string, now: number): string {
  const [y, m, d] = day.split('-').map(Number);
  const noon = new Date(y, m - 1, d, 12, 0, 0, 0).getTime();
  return new Date(Math.min(noon, now)).toISOString();
}

/** Writes a past workout: its session, exercises in order and sets. Saving it again changes the same rows. */
export async function savePastWorkout(engine: SyncEngine, userId: string, workout: PastWorkoutInput, now: number = Date.now()) {
  const id = pastSessionId(userId, workout.key);
  const existing = await engine.row(TABLES.workoutInProgress, id);
  const start = typeof existing?.started_at === 'string' && existing.day === workout.day ? existing.started_at : pastStart(workout.day, now);
  const session = await engine.write(TABLES.workoutInProgress, {
    id,
    user_id: userId,
    status: 'finished',
    day: workout.day,
    name: workout.name.trim().slice(0, 80),
    groups: workout.groups.slice(0, 20),
    started_at: start,
    finished_at: start,
    deleted_at: null,
  });

  const exercises = workout.exercises.filter((exercise) => exercise.sets.length > 0);
  const keep = new Set(exercises.map((exercise) => exercise.id));
  const picked = (await engine.rows(TABLES.sessionExercises)).filter((row) => row.session_id === id);
  for (const row of picked) {
    if (!row.deleted_at && !keep.has(String(row.exercise_id))) await engine.write(TABLES.sessionExercises, { ...row, deleted_at: new Date(now).toISOString() });
  }
  for (let i = 0; i < exercises.length; i++) {
    const rowId = sessionExerciseId(id, exercises[i].id);
    const current = await engine.row(TABLES.sessionExercises, rowId);
    if (current && current.position === i && !current.deleted_at) continue;
    await engine.write(TABLES.sessionExercises, { id: rowId, session_id: id, exercise_id: exercises[i].id, user_id: userId, position: i, deleted_at: null });
  }

  const sets = (await engine.rows(TABLES.setLogs)).filter((row) => row.session_id === id);
  const limit = workout.unit === 'kg' ? 4500 : 9999;
  for (const exercise of exercises) {
    const rows = exercise.sets.slice(0, MAX_SETS);
    for (let i = 0; i < rows.length; i++) {
      const setRowId = setId(id, exercise.id, i + 1);
      const before = sets.find((row) => row.id === setRowId);
      const loggedAt = before?.done && typeof before.logged_at === 'string' ? before.logged_at : start;
      const values = {
        weight: round1(clamp(rows[i].weight, 0, limit)),
        unit: workout.unit,
        reps: round1(clamp(rows[i].reps, 1, 999)),
        half: !!rows[i].half,
      };
      if (before && !before.deleted_at && before.done && before.weight === values.weight && before.unit === values.unit && before.reps === values.reps && !!before.half === values.half) continue;
      await engine.write(TABLES.setLogs, {
        id: setRowId,
        user_id: userId,
        session_id: id,
        exercise_id: exercise.id,
        set_number: i + 1,
        ...values,
        done: true,
        logged_at: loggedAt,
        deleted_at: null,
      });
    }
  }
  for (const row of sets) {
    if (row.deleted_at) continue;
    const exercise = exercises.find((item) => item.id === String(row.exercise_id));
    const count = exercise ? Math.min(MAX_SETS, exercise.sets.length) : 0;
    if (Number(row.set_number) > count) await engine.write(TABLES.setLogs, { ...row, deleted_at: new Date(now).toISOString() });
  }
  return session;
}

/** Removes a past workout (deleted_at on its session), so the person's other devices learn it too. */
export async function removePastWorkout(engine: SyncEngine, userId: string, key: string, now: number = Date.now()): Promise<Row | null> {
  const id = pastSessionId(userId, key);
  if (!(await engine.row(TABLES.workoutInProgress, id))) return null;
  return engine.write(TABLES.workoutInProgress, { id, user_id: userId, deleted_at: new Date(now).toISOString() });
}

/** Undo for a remove: the session is live again with every set it had. */
export async function restorePastWorkout(engine: SyncEngine, userId: string, key: string): Promise<Row | null> {
  const id = pastSessionId(userId, key);
  if (!(await engine.row(TABLES.workoutInProgress, id))) return null;
  return engine.write(TABLES.workoutInProgress, { id, user_id: userId, deleted_at: null });
}
