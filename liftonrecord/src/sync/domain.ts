/**
 * The writes each ticket needs, on top of the sync engine. Screens call these once the server switch is on;
 * until then they keep their stand-in stores and nothing here runs.
 *
 * - GYM-08.3 / GYM-18.6: a set logged with no signal is queued and sent once.
 * - GYM-63.3: a comment written offline shows as "Sending" and posts once on reconnect.
 * - GYM-18.6: suggestions are queued the same way.
 * - GYM-44.2: today's groups and picks are kept on the device and synced (the person's planned session for the day).
 * - GYM-89.5: the standard sets and reps and the per-set results are saved offline and synced later.
 * - GYM-92.3: the workout in progress survives restarts, sign-ins and other devices; stopping it keeps the
 *   checked sets.
 *
 * Table and column names are the real ones (supabase/SHAPES.md, migrations 1060, 2010, 4030, 4050, 4060):
 * - workout_sessions: one row per workout. status 'planned' holds today's picks (one per person per day),
 *   'in_progress' the running workout, then 'finished' or 'stopped' with finished_at.
 * - session_exercises: the exercises of a session in order (key session_id and exercise_id, removed with deleted_at).
 *   A set row needs its exercise here first, so the screen picks the exercise before logging a set.
 * - set_logs: every set row, planned or checked off. weight is kept as typed with its unit; done and logged_at mark
 *   a checked set.
 */

import type { SyncEngine } from './engine';
import { PENDING } from './engine';
import { stableId } from './ids';
import { TABLES } from './rules';
import type { Row } from './types';

export { stableId } from './ids';

export type WeightUnit = 'lb' | 'kg';

export type SetLogInput = {
  sessionId: string;
  exerciseId: string;
  /** Set number within the exercise, 1 to 10 (a half set is the last number). */
  setNumber: number;
  /** Weight as typed, in `unit`. 0 is body weight. */
  weight: number;
  unit: WeightUnit;
  /** 1 to 999, one decimal allowed. */
  reps: number;
  half?: boolean;
  /** Checked off (default true). An unchecked row is a planned set. */
  done?: boolean;
  /** When the set was checked off (milliseconds). */
  doneAt?: number;
  /** Device-made id, when the screen already has one. Defaults to one made from session, exercise and set number. */
  id?: string;
};

/** The id of a set row: the same on every device for the same session, exercise and set number. */
export function setId(sessionId: string, exerciseId: string, setNumber: number) {
  return stableId(`${sessionId}/${exerciseId}/${setNumber}`);
}

/** The device id of a session_exercises row (see TableShape.key in rules.ts). */
export function sessionExerciseId(sessionId: string, exerciseId: string) {
  return stableId(`${sessionId}/${exerciseId}`);
}

/** GYM-08.3 / GYM-18.6. Logging the same set twice (same id) keeps one row. */
export function logSet(engine: SyncEngine, userId: string, set: SetLogInput) {
  const done = set.done ?? true;
  return engine.write(TABLES.setLogs, {
    id: set.id ?? setId(set.sessionId, set.exerciseId, set.setNumber),
    user_id: userId,
    session_id: set.sessionId,
    exercise_id: set.exerciseId,
    set_number: set.setNumber,
    weight: set.weight,
    unit: set.unit,
    reps: set.reps,
    half: set.half ?? false,
    done,
    logged_at: done ? new Date(set.doneAt ?? Date.now()).toISOString() : null,
  });
}

/** Adds (or moves) an exercise in a session, at `position` (0 is first). */
export function pickExercise(engine: SyncEngine, userId: string, sessionId: string, exerciseId: string, position: number) {
  return engine.write(TABLES.sessionExercises, {
    id: sessionExerciseId(sessionId, exerciseId),
    session_id: sessionId,
    exercise_id: exerciseId,
    user_id: userId,
    position,
    deleted_at: null,
  });
}

/** The live exercises of a session on this device, in order. */
export async function sessionExercises(engine: SyncEngine, sessionId: string): Promise<Row[]> {
  return (await engine.rows(TABLES.sessionExercises))
    .filter((r) => r.session_id === sessionId && !r.deleted_at)
    .sort((a, b) => Number(a.position) - Number(b.position));
}

/** Writes the session's exercise list: new ones added in order, ones no longer picked marked removed. */
async function writePicks(engine: SyncEngine, userId: string, sessionId: string, exercises: string[]) {
  const keep = new Set(exercises);
  for (const row of await sessionExercises(engine, sessionId)) {
    if (!keep.has(String(row.exercise_id))) {
      await engine.write(TABLES.sessionExercises, { ...row, deleted_at: new Date().toISOString() });
    }
  }
  for (let i = 0; i < exercises.length; i++) {
    const current = await engine.row(TABLES.sessionExercises, sessionExerciseId(sessionId, exercises[i]));
    if (current && current.position === i && !current.deleted_at) continue;
    await pickExercise(engine, userId, sessionId, exercises[i], i);
  }
}

/** GYM-63.3. Empty comments are refused here too (the screen says "Type a comment first."). */
export async function postComment(
  engine: SyncEngine,
  userId: string,
  exerciseId: string,
  body: string,
  id?: string,
  replyTo?: string
) {
  const text = body.trim();
  if (!text) throw new Error('Type a comment first.');
  // user_id stays on the device for the screen; the server fills it from the sign-in.
  const row: Omit<Row, 'id'> & { id?: string } = { id, user_id: userId, exercise_id: exerciseId, body: text };
  if (replyTo) row.parent_comment_id = replyTo;
  return engine.write(TABLES.comments, row);
}

/** GYM-63.3: what the comment line shows under the text. */
export function commentState(row: Row): 'sending' | 'posted' {
  return row[PENDING] ? 'sending' : 'posted';
}

/** One like per person per comment, so the like's device id is the comment's id. */
export function likeComment(engine: SyncEngine, userId: string, commentId: string) {
  return engine.write(TABLES.commentLikes, { id: commentId, user_id: userId, comment_id: commentId });
}

export function unlikeComment(engine: SyncEngine, commentId: string) {
  return engine.remove(TABLES.commentLikes, commentId);
}

export type SuggestionCategory = 'wrong_name' | 'wrong_movement' | 'wrong_muscles' | 'animation_glitch' | 'other';

/** GYM-18.6, GYM-16.1. A suggestion ("Something wrong with this exercise?"), private to Ryan. */
export async function sendSuggestion(
  engine: SyncEngine,
  userId: string,
  exerciseId: string,
  category: SuggestionCategory,
  details: string,
  options: { id?: string; momentSeconds?: number } = {}
) {
  const text = details.trim();
  if (!text) throw new Error('Type a suggestion first.');
  const row: Omit<Row, 'id'> & { id?: string } = { id: options.id, user_id: userId, exercise_id: exerciseId, category, details: text };
  if (options.momentSeconds !== undefined) row.moment_seconds = options.momentSeconds;
  return engine.write(TABLES.suggestions, row);
}

/** The id of the person's planned session for a day: the same on every device, so every device edits one row. */
export function plannedSessionId(userId: string, day: string) {
  return stableId(`planned/${userId}/${day}`);
}

/**
 * GYM-44.2. Today's picks: the person's planned session for their day, with its groups, and the picked exercises
 * in order in session_exercises. Every device writes the same rows and the newest change wins.
 */
export async function saveTodayPicks(
  engine: SyncEngine,
  userId: string,
  picks: { groups: string[]; exercises: string[]; day: string }
) {
  const id = plannedSessionId(userId, picks.day);
  const session = await engine.write(TABLES.todayPicks, {
    id,
    user_id: userId,
    status: 'planned',
    day: picks.day,
    groups: picks.groups,
  });
  await writePicks(engine, userId, id, picks.exercises);
  return session;
}

/** Today's picks on this device: the planned session and its exercise ids in order. */
export async function todayPicks(engine: SyncEngine, userId: string, day: string): Promise<(Row & { exercises: string[] }) | undefined> {
  const session = await engine.row(TABLES.todayPicks, plannedSessionId(userId, day));
  if (!session) return undefined;
  const exercises = (await sessionExercises(engine, session.id)).map((r) => String(r.exercise_id));
  return { ...session, exercises };
}

/**
 * GYM-89.5. The standard sets and reps, the same on every device (the person's one workout_settings row), with
 * "Use what I did last time" and "Use my standard" (use_last_time and use_standard, supabase/migrations/10000).
 */
export function saveStandard(
  engine: SyncEngine,
  userId: string,
  standard: { sets: number; reps: number; useLastTime: boolean; useStandard: boolean }
) {
  return engine.write(TABLES.workoutSettings, {
    id: userId,
    user_id: userId,
    // The table keeps whole numbers: standard_sets 1 to 10, standard_reps 1 to 100 (migration 1060).
    standard_sets: clamp(Math.round(standard.sets), 1, 10),
    standard_reps: clamp(Math.round(standard.reps), 1, 100),
    use_last_time: standard.useLastTime,
    use_standard: standard.useStandard,
  });
}

export type PlannedSetInput = { weight: number; unit: WeightUnit; reps: number; done: boolean; half?: boolean };

function clamp(value: number, low: number, high: number) {
  return Math.min(high, Math.max(low, value));
}

/**
 * Makes sure an exercise is in the session (session_exercises) before a set row names it: set_logs has a foreign
 * key to session_exercises, and the outbox sends in the order changes were made, so the pick always goes first.
 * An exercise that is already there (live) is left alone.
 */
export async function ensurePicked(engine: SyncEngine, userId: string, sessionId: string, exerciseId: string) {
  const current = await engine.row(TABLES.sessionExercises, sessionExerciseId(sessionId, exerciseId));
  if (current && !current.deleted_at) return current;
  const position = (await sessionExercises(engine, sessionId)).length;
  return pickExercise(engine, userId, sessionId, exerciseId, position);
}

/** GYM-08.3 with the pick first: logs a set for an exercise that may not be in the session yet (a swap, say). */
export async function logPickedSet(engine: SyncEngine, userId: string, set: SetLogInput) {
  await ensurePicked(engine, userId, set.sessionId, set.exerciseId);
  return logSet(engine, userId, set);
}

function sameSet(row: Row, set: PlannedSetInput, loggedAt: string | null) {
  return (
    !row.deleted_at &&
    Number(row.weight) === set.weight &&
    row.unit === set.unit &&
    Number(row.reps) === set.reps &&
    Boolean(row.half) === Boolean(set.half) &&
    Boolean(row.done) === set.done &&
    (row.logged_at ?? null) === loggedAt
  );
}

/**
 * GYM-92.3 and GYM-89.5. The workout in progress: the session row (status in_progress until it is stopped or
 * finished), its exercises in order, and every set row with its planned weight and reps and its done tick, so
 * per-set results are on the device at once and on the server as soon as there is a signal, and another device
 * can pick it up.
 *
 * - `order` is today's picks in order (default: the keys of `sets`). `swappedOut` exercises stay in the session
 *   after the picks with swapped_out true, so their checked sets still count (Ryan, 2026-12-07).
 * - A checked set keeps the time it was first checked (the server refuses a change, migration 9090); a newly
 *   checked set gets `now`. An unchecked set has no time.
 * - Set rows past the last one (after One fewer set) are marked removed, so the server keeps one live row per
 *   set number. Rows that did not change are not sent again.
 */
export async function saveWorkoutInProgress(
  engine: SyncEngine,
  userId: string,
  workout: {
    id: string;
    day: string;
    name: string;
    groups: string[];
    startedAt: number;
    currentExercise: string;
    sets: Record<string, PlannedSetInput[]>;
    order?: string[];
    swappedOut?: string[];
    now?: number;
  }
) {
  const session = await engine.write(TABLES.workoutInProgress, {
    id: workout.id,
    user_id: userId,
    status: 'in_progress',
    day: workout.day,
    name: workout.name.slice(0, 80),
    groups: workout.groups.slice(0, 20),
    started_at: new Date(workout.startedAt).toISOString(),
    current_exercise: workout.currentExercise,
    finished_at: null,
  });
  const picks = (workout.order ?? Object.keys(workout.sets)).filter((id, at, all) => all.indexOf(id) === at);
  const swapped = (workout.swappedOut ?? []).filter((id) => !picks.includes(id));
  await writePicks(engine, userId, workout.id, [...picks, ...swapped]);
  for (const id of swapped) {
    const row = await engine.row(TABLES.sessionExercises, sessionExerciseId(workout.id, id));
    if (row && !row.swapped_out) await engine.write(TABLES.sessionExercises, { ...row, swapped_out: true });
  }
  const now = workout.now ?? Date.now();
  const existing = await sessionSets(engine, workout.id, true);
  for (const exerciseId of [...picks, ...swapped]) {
    const rows = workout.sets[exerciseId] ?? [];
    for (let i = 0; i < rows.length && i < 10; i++) {
      const set = rows[i];
      const before = existing.find((r) => r.id === setId(workout.id, exerciseId, i + 1));
      const keptTime = set.done && before?.done && typeof before.logged_at === 'string' ? before.logged_at : null;
      const loggedAt = set.done ? (keptTime ?? new Date(now).toISOString()) : null;
      if (before && sameSet(before, set, loggedAt)) continue;
      await engine.write(TABLES.setLogs, {
        id: setId(workout.id, exerciseId, i + 1),
        user_id: userId,
        session_id: workout.id,
        exercise_id: exerciseId,
        set_number: i + 1,
        weight: set.weight,
        unit: set.unit,
        reps: set.reps,
        half: set.half ?? false,
        done: set.done,
        logged_at: loggedAt,
        deleted_at: null,
      });
    }
  }
  // Rows past the end, and rows of exercises no longer in the workout, are marked removed.
  const live = new Set([...picks, ...swapped]);
  for (const row of existing) {
    if (row.deleted_at) continue;
    const exerciseId = String(row.exercise_id);
    const count = live.has(exerciseId) ? Math.min(10, (workout.sets[exerciseId] ?? []).length) : 0;
    if (Number(row.set_number) > count) await engine.write(TABLES.setLogs, { ...row, deleted_at: new Date(now).toISOString() });
  }
  return session;
}

/** A workout as the device keeps it, ready for today-workout.ts (GYM-92.3: pulled after a sign-in). */
export type WorkoutOnDevice = {
  id: string;
  day: string;
  name: string;
  groups: string[];
  startedAt: number;
  currentExercise: string;
  /** Today's picks in order (swapped-out exercises left out). */
  order: string[];
  swappedOut: string[];
  sets: Record<string, PlannedSetInput[]>;
};

/** Reads a session and its exercises and sets from the device into the shape the Workout screen keeps. */
export async function workoutOnDevice(engine: SyncEngine, session: Row): Promise<WorkoutOnDevice> {
  const exercises = await sessionExercises(engine, session.id);
  const sets: Record<string, PlannedSetInput[]> = {};
  const rows = (await sessionSets(engine, session.id)).sort((a, b) => Number(a.set_number) - Number(b.set_number));
  for (const row of rows) {
    const id = String(row.exercise_id);
    (sets[id] ??= []).push({
      weight: Number(row.weight),
      unit: row.unit === 'kg' ? 'kg' : 'lb',
      reps: Number(row.reps),
      done: Boolean(row.done),
      ...(row.half ? { half: true } : {}),
    });
  }
  const started = typeof session.started_at === 'string' ? Date.parse(session.started_at) : NaN;
  return {
    id: session.id,
    day: String(session.day ?? ''),
    name: String(session.name ?? ''),
    groups: Array.isArray(session.groups) ? session.groups.map(String) : [],
    startedAt: Number.isNaN(started) ? 0 : started,
    currentExercise: String(session.current_exercise ?? ''),
    order: exercises.filter((r) => !r.swapped_out).map((r) => String(r.exercise_id)),
    swappedOut: exercises.filter((r) => r.swapped_out).map((r) => String(r.exercise_id)),
    sets,
  };
}

/** GYM-92.3: the person's workout in progress on this device, if any (after a restart or a sign-in and pull). */
export async function workoutInProgress(engine: SyncEngine, userId: string): Promise<Row | undefined> {
  const all = await engine.rows(TABLES.workoutInProgress);
  return all
    .filter((w) => w.user_id === userId && w.status === 'in_progress' && !w.deleted_at)
    .sort((a, b) => String(b.updated_at ?? '').localeCompare(String(a.updated_at ?? '')))[0];
}

/** The live set rows of a session on this device (with `withRemoved`, the removed ones too). */
export async function sessionSets(engine: SyncEngine, sessionId: string, withRemoved = false): Promise<Row[]> {
  return (await engine.rows(TABLES.setLogs)).filter((r) => r.session_id === sessionId && (withRemoved || !r.deleted_at));
}

/**
 * GYM-92.3: Stop workout (or Finish). Every set row is already its own set_logs row with a fixed id, so stopping
 * twice, or on two devices, never doubles a set: only the session is marked stopped or finished. Returns how
 * many checked sets the workout keeps (as this device knows them).
 */
export async function stopWorkout(engine: SyncEngine, userId: string, workoutId: string, how: 'stopped' | 'finished', at: number) {
  const workout = await engine.row(TABLES.workoutInProgress, workoutId);
  if (!workout) return { saved: 0 };
  const saved = (await sessionSets(engine, workoutId)).filter((s) => s.done).length;
  await engine.write(TABLES.workoutInProgress, { id: workoutId, user_id: userId, status: how, finished_at: new Date(at).toISOString() });
  return { saved };
}

/** The name typed on the page after Finish (GYM-344). Only the name is sent. A workout that was thrown away is left alone. */
export async function renameWorkout(engine: SyncEngine, userId: string, workoutId: string, name: string) {
  const workout = await engine.row(TABLES.workoutInProgress, workoutId);
  if (!workout || workout.deleted_at) return;
  await engine.write(TABLES.workoutInProgress, { id: workoutId, user_id: userId, name: name.trim().slice(0, 80) });
}

/**
 * "Cancel, don't save workout" on the page after Finish (Ryan, 2026-12-21): the session, its exercises and its sets are
 * marked removed with deleted_at, so history, stats and records on every device leave them out. Twice is harmless.
 */
export async function discardWorkout(engine: SyncEngine, userId: string, workoutId: string, at: number) {
  const workout = await engine.row(TABLES.workoutInProgress, workoutId);
  if (!workout) return;
  const deleted_at = new Date(at).toISOString();
  for (const row of await sessionSets(engine, workoutId)) await engine.write(TABLES.setLogs, { ...row, deleted_at });
  for (const row of await sessionExercises(engine, workoutId)) await engine.write(TABLES.sessionExercises, { ...row, deleted_at });
  if (!workout.deleted_at) await engine.write(TABLES.workoutInProgress, { id: workoutId, user_id: userId, deleted_at });
}

// ---- server wave 2 (s7): stars, history, last time, records, sign-in pull -------------------------------------

/** The person's own day as YYYY-MM-DD on this phone (workout_sessions.day, GYM-44.1). */
export function localDay(at: number = Date.now()): string {
  const d = new Date(at);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Whole days from `day` to `today` (both YYYY-MM-DD). 0 is today. */
export function daysBetween(day: string, today: string): number {
  const a = Date.parse(`${day}T00:00:00Z`);
  const b = Date.parse(`${today}T00:00:00Z`);
  if (Number.isNaN(a) || Number.isNaN(b)) return 0;
  return Math.max(0, Math.round((b - a) / 86_400_000));
}

/** The device id of a favorites row (key user_id and exercise_id, see TableShape.key in rules.ts). */
export function favoriteId(userId: string, exerciseId: string) {
  return stableId(`${userId}/${exerciseId}`);
}

/** GYM-14, GYM-87: stars or unstars one exercise. Unstarring sets deleted_at so the person's other devices learn it. */
export function setStar(engine: SyncEngine, userId: string, exerciseId: string, starred: boolean, at: number = Date.now()) {
  return engine.write(TABLES.favorites, {
    id: favoriteId(userId, exerciseId),
    user_id: userId,
    exercise_id: exerciseId,
    deleted_at: starred ? null : new Date(at).toISOString(),
  });
}

/** The person's live stars on this device, oldest star first (the order they were starred in). */
export async function starredExercises(engine: SyncEngine, userId: string): Promise<string[]> {
  return (await engine.rows(TABLES.favorites))
    .filter((r) => r.user_id === userId && !r.deleted_at)
    .sort((a, b) => String(a.created_at ?? a.updated_at ?? '').localeCompare(String(b.created_at ?? b.updated_at ?? '')))
    .map((r) => String(r.exercise_id));
}

/** Writes only the stars that changed: new ones starred, ones no longer in `starred` unstarred. Returns how many. */
export async function syncStars(engine: SyncEngine, userId: string, starred: string[], at: number = Date.now()) {
  const now = new Set(await starredExercises(engine, userId));
  const want = new Set(starred);
  let changed = 0;
  for (const id of starred) {
    if (now.has(id)) continue;
    await setStar(engine, userId, id, true, at);
    changed++;
  }
  for (const id of now) {
    if (want.has(id)) continue;
    await setStar(engine, userId, id, false, at);
    changed++;
  }
  return changed;
}

/** Brings down everything the training screens need after a sign-in, page by page (1000 rows a page). */
export async function pullTraining(engine: SyncEngine, maxPages = 20): Promise<{ ok: boolean; error?: string }> {
  // Parents first, so a set row never arrives before its session on the device either.
  for (const table of [TABLES.workoutInProgress, TABLES.sessionExercises, TABLES.setLogs, TABLES.favorites, TABLES.workoutSettings]) {
    for (let page = 0; page < maxPages; page++) {
      const answer = await engine.pull(table);
      if (!answer.ok) return { ok: false, error: answer.error };
      if (answer.merged < 1000) break;
    }
  }
  return { ok: true };
}

/** One set as get_last_session and the history read it from the server. */
export type DoneSet = { exercise_id?: unknown; set_number?: unknown; weight?: unknown; unit?: unknown; reps?: unknown; half?: unknown; done?: unknown; deleted_at?: unknown };

/** Last time's numbers from some checked sets: how many sets (a half set is 0.5) and the heaviest set's weight and reps. */
export function summarizeSets(sets: DoneSet[]): { sets: number; reps: number; weight: number; unit: WeightUnit; kg: number } | undefined {
  const done = sets.filter((s) => s.done !== false && !s.deleted_at);
  if (done.length === 0) return undefined;
  const kgOf = (s: DoneSet) => (s.unit === 'lb' ? Number(s.weight) * 0.45359237 : Number(s.weight));
  const top = done.reduce((a, b) => (kgOf(b) > kgOf(a) || (kgOf(b) === kgOf(a) && Number(b.reps) > Number(a.reps)) ? b : a));
  const count = done.reduce((n, s) => n + (s.half ? 0.5 : 1), 0);
  return {
    sets: count,
    reps: Number(top.reps),
    weight: Number(top.weight),
    unit: top.unit === 'kg' ? 'kg' : 'lb',
    kg: Math.round(kgOf(top) * 10) / 10,
  };
}

/** GYM-08.2, GYM-89.4: the rows of get_last_session(p_exercise_id) as last time's numbers, with its day. */
export function lastTimeFromRows(rows: (DoneSet & { day?: unknown })[]) {
  const summary = summarizeSets(rows);
  if (!summary) return undefined;
  return { ...summary, day: String(rows[0]?.day ?? '') };
}

/** One exercise in the workout history: its latest finished or stopped workout (GYM-86, GYM-14, GYM-143). */
export type HistoryItem = {
  exerciseId: string;
  sessionId: string;
  day: string;
  daysAgo: number;
  sets: number;
  reps: number;
  weight: number;
  unit: WeightUnit;
  kg: number;
};

/** A finished workout with its sets, as the history read asks for it (workout_sessions with set_logs and session_exercises). */
export type HistorySession = {
  id: string;
  day: string;
  status?: string;
  name?: string | null;
  started_at?: string | null;
  finished_at?: string | null;
  set_logs?: DoneSet[] | null;
  session_exercises?: { exercise_id?: unknown; deleted_at?: unknown }[] | null;
};

/** A workout's checked sets by exercise, without removed sets and removed exercises. */
function doneSetsByExercise(session: HistorySession): Map<string, DoneSet[]> {
  const removed = new Set((session.session_exercises ?? []).filter((e) => e.deleted_at).map((e) => String(e.exercise_id)));
  const byExercise = new Map<string, DoneSet[]>();
  for (const set of session.set_logs ?? []) {
    if (!set.done || set.deleted_at) continue;
    const id = String(set.exercise_id);
    if (removed.has(id)) continue;
    (byExercise.get(id) ?? byExercise.set(id, []).get(id)!).push(set);
  }
  return byExercise;
}

/**
 * Turns finished workouts (newest first) into one history line per exercise, most recent first. An exercise
 * already in `seen` (from an earlier page) is left out, so pages join without repeats. Exercises removed from a
 * workout do not count, like the training_done_sets view.
 */
export function historyFromSessions(sessions: HistorySession[], today: string, seen: Set<string> = new Set()): HistoryItem[] {
  const out: HistoryItem[] = [];
  for (const session of sessions) {
    for (const [exerciseId, sets] of doneSetsByExercise(session)) {
      if (seen.has(exerciseId)) continue;
      const summary = summarizeSets(sets);
      if (!summary) continue;
      seen.add(exerciseId);
      out.push({ exerciseId, sessionId: session.id, day: session.day, daysAgo: daysBetween(session.day, today), ...summary });
    }
  }
  return out;
}

/** One whole finished workout, with every checked set (GYM-344). The history lines above keep only an exercise's latest one. */
export type PastSession = {
  id: string;
  /** The name the person gave it, or empty. */
  name: string;
  day: string;
  daysAgo: number;
  /** Date.getTime() numbers, 0 when the server has none. */
  startedAt: number;
  finishedAt: number;
  exercises: { exerciseId: string; sets: { weight: number; unit: WeightUnit; reps: number; half: boolean }[] }[];
};

/** Turns finished workouts into whole workouts, in the order given. One with no checked set left is skipped (GYM-344). */
export function workoutsFromSessions(sessions: HistorySession[], today: string): PastSession[] {
  const time = (value: unknown) => (typeof value === 'string' ? Date.parse(value) || 0 : 0);
  const out: PastSession[] = [];
  for (const session of sessions) {
    const exercises = [...doneSetsByExercise(session)].map(([exerciseId, sets]) => ({
      exerciseId,
      sets: [...sets]
        .sort((a, b) => Number(a.set_number) - Number(b.set_number))
        .map((set) => ({ weight: Number(set.weight), unit: (set.unit === 'kg' ? 'kg' : 'lb') as WeightUnit, reps: Number(set.reps), half: Boolean(set.half) })),
    }));
    if (exercises.length === 0) continue;
    out.push({
      id: session.id,
      name: String(session.name ?? '').trim(),
      day: session.day,
      daysAgo: daysBetween(session.day, today),
      startedAt: time(session.started_at),
      finishedAt: time(session.finished_at),
      exercises,
    });
  }
  return out;
}

/** Reads one page of finished workouts, newest first: rows `from` to `to` (inclusive, like PostgREST range). */
export type FetchSessions = (from: number, to: number) => PromiseLike<{ data: unknown; error: { message?: string } | null }>;

/**
 * GYM-86 history, paged: reads finished and stopped workouts page by page until `want` exercises are found or the
 * pages run out (or `maxPages`). Returns the lines, the next page number and whether there may be more.
 */
export async function loadHistory(
  fetchPage: FetchSessions,
  options: { today: string; pageSize?: number; want?: number; maxPages?: number; startPage?: number; seen?: Set<string> }
): Promise<{ ok: true; items: HistoryItem[]; workouts: PastSession[]; nextPage: number; more: boolean } | { ok: false; error: string }> {
  const size = options.pageSize ?? 20;
  const want = options.want ?? 30;
  const seen = options.seen ?? new Set<string>();
  const items: HistoryItem[] = [];
  const workouts: PastSession[] = [];
  let page = options.startPage ?? 0;
  const last = page + (options.maxPages ?? 5);
  let more = true;
  while (more && page < last && items.length < want) {
    const answer = await fetchPage(page * size, page * size + size - 1);
    if (answer.error) return { ok: false, error: answer.error.message ?? 'history read failed' };
    const rows = (Array.isArray(answer.data) ? answer.data : []) as HistorySession[];
    items.push(...historyFromSessions(rows, options.today, seen));
    workouts.push(...workoutsFromSessions(rows, options.today));
    more = rows.length === size;
    page++;
  }
  return { ok: true, items, workouts, nextPage: page, more };
}

/** GYM-10.1: compare_with_last rows, each checked set next to the same set last time (prev null when none). */
export function compareFromRows(rows: Row[] | unknown[]) {
  return (rows as Record<string, unknown>[]).map((r) => ({
    exerciseId: String(r.exercise_id),
    setNumber: Number(r.set_number),
    weight: Number(r.weight),
    unit: (r.unit === 'kg' ? 'kg' : 'lb') as WeightUnit,
    reps: Number(r.reps),
    prev:
      r.prev_session_id == null || r.prev_weight == null
        ? null
        : { sessionId: String(r.prev_session_id), weight: Number(r.prev_weight), unit: (r.prev_unit === 'kg' ? 'kg' : 'lb') as WeightUnit, reps: Number(r.prev_reps) },
  }));
}

export type SetRecord = { kind: string; scope: 'best_ever' | 'best_90_days' | string; value: number; previousBest: number | null; unit: WeightUnit };

/** GYM-203: set_records(p_set_id) rows, biggest first (best ever, then 90 days). Empty when the set beats nothing. */
export function recordsFromRows(rows: unknown[]): SetRecord[] {
  return (rows as Record<string, unknown>[]).map((r) => ({
    kind: String(r.kind),
    scope: String(r.scope),
    value: Number(r.value),
    previousBest: r.previous_best == null ? null : Number(r.previous_best),
    unit: r.unit === 'kg' ? 'kg' : 'lb',
  }));
}
