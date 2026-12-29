/**
 * Server adapter for training (server wave 2, stream s7): today's picks, stars, the workout in progress with every
 * set, the standard sets and reps, history and "Last time". Loaded only in server builds: src/state/today-workout.ts
 * starts it behind `process.env.EXPO_PUBLIC_USE_SERVER === '1'`, and src/workout/store.ts tells it when a workout is finished.
 *
 * How it works, in plain words:
 * - Nothing happens until someone is signed in (src/server/auth.ts) and the switch is on (isServerOn()).
 * - Sign in (GYM-92.3): the person's sessions, picked exercises, sets, stars and standard are pulled to the device,
 *   then the stores are filled from them: the workout in progress comes back with every set and check (on an
 *   earlier day it shows as "Unfinished workout", GYM-93), else today's picks; stars and history replace the
 *   stand-ins. Until that is done nothing is sent, so stand-in data never reaches the server.
 * - After that the screens keep using their stores as before, and this file mirrors each change to the sync
 *   engine (device first, then the server when there is a signal): picks and ticked groups to today's planned
 *   session, stars to favorites, the workout in progress (session, exercises in order, every set row) a moment
 *   after each change, the standard when it changes. Stop marks the session stopped; Finish marks it finished.
 * - The workout in progress is one session row. Its id is made on the phone when the workout starts and kept by
 *   its start time, so Undo on Stats (and Back to the workout) reopens the same row instead of making a second.
 * - Changes to the session store (src/state/session.ts) arrive through subscribeSession, and today-workout.ts has
 *   its own listener. A sign-in or sign-out always changes the session too, so the same listener notices it.
 * Writes go one after another through one queue, so a finish always reaches the outbox before the next start.
 */

import { currentUserId } from '@/server/auth';
import { getSupabase } from '@/server/client';
import { isServerOn } from '@/server/switch';
import {
  TABLES,
  compareFromRows,
  discardWorkout,
  getSync,
  localDay,
  logPickedSet,
  pullTraining,
  recordsFromRows,
  renameWorkout,
  saveStandard,
  saveWorkoutInProgress,
  setId,
  stopWorkout,
  workoutInProgress,
  workoutOnDevice,
  type PlannedSetInput,
} from '@/sync';
import { newId } from '@/sync/ids';
import { fillLastTimes, refreshHistory, resetHistory } from '@/home/server';
import { muscleGroups } from '@/home/groups';
import { exerciseById } from '@/pick/library';
import { setPicked } from '@/pick/picks';
import { loadPicks, loadStars, savePicks, saveStars } from '@/pick/server';
import { getSession, setSession, subscribeSession, type Session } from '@/state/session';
import { loadWorkoutSettings } from '@/workout-settings/store';
import { getTodayWorkout, setTodayWorkout, setsFor, subscribeTodayWorkout, type PlannedSet, type TodayWorkout } from '@/state/today-workout';

import { getSwappedOut, lastTime, markSwappedOut } from './store';

const SAVE_MS = 500;

let started = false;
let userId: string | null = null;
let ready = false;
let seenSession: Session | null = null;
let seenToday: TodayWorkout | null = null;
let saveTimer: ReturnType<typeof setTimeout> | null = null;
/** Workout session ids by start time (Date.getTime()), so a reopened workout keeps its row. */
const sessionByStart = new Map<number, string>();
/** Sessions already marked finished or stopped on this device. */
const ended = new Set<string>();
/** Names still being typed on the page after Finish, by session id. */
const renameTimers = new Map<string, ReturnType<typeof setTimeout>>();
let queue: Promise<unknown> = Promise.resolve();

function run(task: () => Promise<unknown>) {
  queue = queue.then(task).catch((error) => console.warn('[training sync]', error));
  return queue;
}

function engine() {
  return isServerOn() ? getSync() : null;
}

/** Starts the adapter once. Safe to call again. */
export function startTrainingSync() {
  if (started || !isServerOn()) return;
  started = true;
  subscribeSession(check);
  subscribeTodayWorkout(onToday);
  check();
}

// ---- sign in and out -------------------------------------------------------------------------------------------

function check() {
  const id = currentUserId();
  if (id !== userId) {
    userId = id;
    ready = false;
    sessionByStart.clear();
    ended.clear();
    resetHistory();
    if (id) void run(() => signedIn(id));
    return;
  }
  if (!userId || !ready) return;
  const session = getSession();
  if (session !== seenSession) {
    const before = seenSession;
    seenSession = session;
    if (before) onSession(before, session);
  }
}

function sameList(a: readonly string[], b: readonly string[]) {
  return a.length === b.length && a.every((item, i) => item === b[i]);
}

function toPlanned(rows: PlannedSetInput[], units: 'lb' | 'kg'): PlannedSet[] {
  return rows.map((row) => ({
    weight: row.unit === units ? row.weight : Math.round((units === 'kg' ? row.weight * 0.45359237 : row.weight / 0.45359237) * 10) / 10,
    reps: row.reps,
    done: row.done,
    ...(row.half ? { half: true } : {}),
  }));
}

/** GYM-92.3: after a sign-in, the device and the stores get the person's training from the server. */
async function signedIn(id: string) {
  const sync = engine();
  if (!sync) return;
  // The stand-in history and stars are never the person's: clear them at once.
  setSession({ history: [], pastWorkouts: [], starredExercises: [] });
  const pulled = await pullTraining(sync);
  if (!pulled.ok) console.warn('[training sync] pull failed, using what is on this device:', pulled.error);
  if (userId !== id) return;

  const settings = await sync.row(TABLES.workoutSettings, id);
  if (settings) {
    setTodayWorkout({
      standardSets: Number(settings.standard_sets) || getTodayWorkout().standardSets,
      standardReps: Number(settings.standard_reps) || getTodayWorkout().standardReps,
      ...(settings.units === 'kg' || settings.units === 'lb' ? { units: settings.units } : {}),
      ...(typeof settings.use_last_time === 'boolean' ? { useLastTime: settings.use_last_time } : {}),
      ...(typeof settings.use_standard === 'boolean' ? { useStandard: settings.use_standard } : {}),
    });
  }
  // The goal and style too, so Home shows the person's goal at once (not only after Workout settings opens).
  void loadWorkoutSettings(id);

  const running = await workoutInProgress(sync, id);
  if (running) {
    const workout = await workoutOnDevice(sync, running);
    const units = getTodayWorkout().units;
    const sets: Record<string, PlannedSet[]> = {};
    for (const [exerciseId, rows] of Object.entries(workout.sets)) sets[exerciseId] = toPlanned(rows, units);
    sessionByStart.set(workout.startedAt, workout.id);
    setTodayWorkout({ sets, name: workout.name, currentExercise: workout.currentExercise, startedAt: workout.startedAt });
    for (const swapped of workout.swappedOut) markSwappedOut(swapped);
    setPicked(workout.order);
    const earlier = workout.day !== '' && workout.day < localDay();
    setSession({ selectedGroups: workout.groups, workoutInProgress: !earlier, unfinishedEarlier: earlier });
  } else {
    const picks = await loadPicks(id);
    if (picks) {
      setPicked(picks.exercises);
      setSession({ selectedGroups: picks.groups });
    }
  }
  setSession({ starredExercises: await loadStars(id) });

  seenSession = getSession();
  seenToday = getTodayWorkout();
  ready = true;
  await refreshHistory(id);
  await fillLastTimes(getSession().pickedExercises);
}

// ---- mirroring changes -------------------------------------------------------------------------------------------

const onServer = (groups: string[]) => groups.filter((group) => (muscleGroups as readonly string[]).includes(group));

function onSession(before: Session, now: Session) {
  const id = userId;
  if (!id) return;
  if (!sameList(before.pickedExercises, now.pickedExercises) || !sameList(before.selectedGroups, now.selectedGroups)) {
    // The server knows the nine muscle groups only, not the extra categories (GYM-418).
    const groups = onServer(now.selectedGroups);
    const picks = now.pickedExercises;
    void run(() => savePicks(id, groups, picks));
    const fresh = picks.filter((p) => !before.pickedExercises.includes(p));
    if (fresh.length) void run(() => fillLastTimes(fresh));
  }
  if (!sameList(before.starredExercises, now.starredExercises)) {
    const stars = now.starredExercises;
    void run(() => saveStars(id, stars));
  }
  if (now.workoutInProgress && !before.workoutInProgress) {
    // A start without a start time (Home's Start workout) gets one now: the server needs it for a running workout.
    if (!getTodayWorkout().startedAt) setTodayWorkout({ startedAt: Date.now() });
    scheduleSave(0);
  } else if (now.workoutInProgress && before.pickedExercises !== now.pickedExercises) {
    scheduleSave();
  } else if (!now.workoutInProgress && before.workoutInProgress) {
    // Stop workout (Home), or Stop it and pick new exercises: the session ends as stopped with its checked sets.
    const started = getTodayWorkout().startedAt;
    const sessionId = started ? sessionByStart.get(started) : undefined;
    if (sessionId && !ended.has(sessionId)) endSession(sessionId, 'stopped', Date.now());
  } else if (before.unfinishedEarlier && !now.unfinishedEarlier && !now.workoutInProgress) {
    // "Finish it now" on the Unfinished workout card (GYM-93).
    const started = getTodayWorkout().startedAt;
    const sessionId = started ? sessionByStart.get(started) : undefined;
    if (sessionId && !ended.has(sessionId)) endSession(sessionId, 'finished', Date.now());
  }
}

function onToday() {
  const today = getTodayWorkout();
  const before = seenToday;
  seenToday = today;
  if (!ready || !userId || !before) return;
  if (
    before.standardSets !== today.standardSets ||
    before.standardReps !== today.standardReps ||
    before.useLastTime !== today.useLastTime ||
    before.useStandard !== today.useStandard
  ) {
    const id = userId;
    const standard = { sets: today.standardSets, reps: today.standardReps, useLastTime: today.useLastTime, useStandard: today.useStandard };
    void run(async () => {
      const sync = engine();
      if (sync) await saveStandard(sync, id, standard);
    });
  }
  if (getSession().workoutInProgress && (before.sets !== today.sets || before.name !== today.name || before.currentExercise !== today.currentExercise || before.startedAt !== today.startedAt)) {
    scheduleSave();
  }
}

function scheduleSave(wait = SAVE_MS) {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = null;
    const session = getSession();
    if (!session.workoutInProgress) return;
    const snapshot = { session, today: getTodayWorkout(), swappedOut: getSwappedOut() };
    void run(() => saveSnapshot(snapshot));
  }, wait);
}

type Snapshot = { session: Session; today: TodayWorkout; swappedOut: string[] };

/** The session row's id for a workout that started at `startedAt`, made on the phone the first time. */
function sessionIdFor(startedAt: number) {
  let id = sessionByStart.get(startedAt);
  if (!id) {
    id = newId();
    sessionByStart.set(startedAt, id);
  }
  return id;
}

async function saveSnapshot({ session, today, swappedOut }: Snapshot) {
  const sync = engine();
  const id = userId;
  if (!sync || !id || !today.startedAt) return;
  const sessionId = sessionIdFor(today.startedAt);
  // Back to the workout, or Undo on Stats: the same workout runs again.
  ended.delete(sessionId);
  const order = session.pickedExercises;
  const sets: Record<string, PlannedSetInput[]> = {};
  const toInput = (rows: PlannedSet[]): PlannedSetInput[] =>
    rows.map((row) => ({ weight: row.weight, unit: today.units, reps: row.reps, done: row.done, ...(row.half ? { half: true } : {}) }));
  for (const exerciseId of order) sets[exerciseId] = toInput(setsFor(exerciseId, lastTime(session, exerciseId, today.units, today.finished), today));
  for (const exerciseId of swappedOut) if (!order.includes(exerciseId)) sets[exerciseId] = toInput((today.sets[exerciseId] ?? []).filter((row) => row.done));
  const groups = Array.from(new Set([...order, ...swappedOut].map((e) => exerciseById(e)?.group).filter((g): g is string => Boolean(g))));
  await saveWorkoutInProgress(sync, id, {
    id: sessionId,
    day: localDay(today.startedAt),
    name: today.name,
    groups: groups.length ? groups : onServer(session.selectedGroups),
    startedAt: today.startedAt,
    currentExercise: today.currentExercise,
    sets,
    order,
    swappedOut: swappedOut.filter((e) => sets[e]?.length),
  });
}

function endSession(sessionId: string, how: 'stopped' | 'finished', at: number, snapshot?: Snapshot) {
  const id = userId;
  if (!id) return;
  ended.add(sessionId);
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = null;
  void run(async () => {
    const sync = engine();
    if (!sync) return;
    if (snapshot) await saveSnapshot(snapshot);
    ended.add(sessionId);
    await stopWorkout(sync, id, sessionId, how, at);
    // The history shows it once the server has it.
    await sync.sync();
    await refreshHistory(id);
  });
}

/**
 * Finish (src/workout/store.ts finishWorkout): saves the sets exactly as they were at Finish, then marks the
 * session finished. Called before the store clears the record.
 */
export function workoutEnded(how: 'stopped' | 'finished', state: { session: Session; today: TodayWorkout; swappedOut: string[]; at: number }) {
  if (!ready || !userId || !state.today.startedAt) return;
  const sessionId = sessionIdFor(state.today.startedAt);
  endSession(sessionId, how, state.at, { session: state.session, today: state.today, swappedOut: [...state.swappedOut] });
}

/** A finished workout the person chose not to save: its row, exercises and sets are marked removed, after Finish's own save. */
export function workoutDiscarded(startedAt: number) {
  const id = userId;
  const sessionId = sessionByStart.get(startedAt);
  if (!ready || !id || !sessionId) return;
  void run(async () => {
    const sync = engine();
    if (!sync) return;
    await discardWorkout(sync, id, sessionId, Date.now());
    await sync.sync();
    await refreshHistory(id);
  });
}

/** A name typed on the page after Finish (GYM-344): saved a moment after the last letter, after Finish's own save. */
export function workoutRenamed(startedAt: number, name: string) {
  const id = userId;
  const sessionId = sessionByStart.get(startedAt);
  if (!ready || !id || !sessionId) return;
  const waiting = renameTimers.get(sessionId);
  if (waiting) clearTimeout(waiting);
  const timer = setTimeout(() => {
    renameTimers.delete(sessionId);
    if (userId !== id) return;
    void run(async () => {
      const sync = engine();
      if (!sync) return;
      await renameWorkout(sync, id, sessionId, name);
      await sync.sync();
      await refreshHistory(id);
    });
  }, SAVE_MS);
  renameTimers.set(sessionId, timer);
}

// ---- reads for screens ---------------------------------------------------------------------------------------------

/** The session id of the workout in progress, or null. */
export function currentSessionId(): string | null {
  const started = getTodayWorkout().startedAt;
  return getSession().workoutInProgress && started ? (sessionByStart.get(started) ?? null) : null;
}

/** Logs one set at once (the exercise is picked into the session first). For screens that log a single set. */
export async function logOneSet(exerciseId: string, setNumber: number, set: PlannedSet) {
  const sync = engine();
  const id = userId;
  const sessionId = currentSessionId();
  if (!sync || !id || !sessionId) return null;
  return logPickedSet(sync, id, {
    sessionId,
    exerciseId,
    setNumber,
    weight: set.weight,
    unit: getTodayWorkout().units,
    reps: set.reps,
    half: set.half,
    done: set.done,
  });
}

/** GYM-203: the personal records a checked set beats (set_records), biggest first. Empty when offline or none. */
export async function recordsForSet(sessionId: string, exerciseId: string, setNumber: number) {
  const supabase = isServerOn() ? getSupabase() : null;
  if (!supabase) return [];
  const { data, error } = await supabase.rpc('set_records', { p_set_id: setId(sessionId, exerciseId, setNumber) });
  return error || !Array.isArray(data) ? [] : recordsFromRows(data);
}

/**
 * GYM-203, GYM-226: right after a set is checked on the Workout screen. Saves the workout in progress at once (not
 * after the usual half second), sends it, then asks set_records about that set. Empty when offline, when the set
 * did not reach the server, or when it beats nothing. `setNumber` counts from 1. Never throws.
 */
export function recordsAfterCheck(exerciseId: string, setNumber: number): Promise<ReturnType<typeof recordsFromRows>> {
  return new Promise((resolve) => {
    if (!ready || !userId) {
      resolve([]);
      return;
    }
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = null;
    void run(async () => {
      const sync = engine();
      const session = getSession();
      const today = getTodayWorkout();
      if (!sync || !session.workoutInProgress || !today.startedAt) return resolve([]);
      await saveSnapshot({ session, today, swappedOut: getSwappedOut() });
      await sync.sync();
      const sessionId = sessionIdFor(today.startedAt);
      if (await sync.isPending('set_logs', setId(sessionId, exerciseId, setNumber))) return resolve([]);
      resolve(await recordsForSet(sessionId, exerciseId, setNumber));
    }).then(() => resolve([]));
  });
}

/** GYM-10.1: every checked set of a workout next to the same set last time (compare_with_last). */
export async function compareWithLast(sessionId: string) {
  const supabase = isServerOn() ? getSupabase() : null;
  if (!supabase) return [];
  const { data, error } = await supabase.rpc('compare_with_last', { p_session_id: sessionId });
  return error || !Array.isArray(data) ? [] : compareFromRows(data);
}
