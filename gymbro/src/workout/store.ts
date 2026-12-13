/**
 * The Workout screen's own state and actions (GYM-88, GYM-91, GYM-52, GYM-55).
 * The sets themselves live in src/state/today-workout.ts and the picks in the session; this file
 * only holds what belongs to this screen: removed sets waiting to come back, and the actions that
 * start and finish a workout. Reset on reload, like the rest of the stand-in.
 */

import { useSyncExternalStore } from 'react';

import { entryWeight } from '@/home/history';
import { exerciseById } from '@/pick/library';
import { getTodayWorkout, setsFor, setTodayWorkout, type FinishedWorkout, type PlannedSet } from '@/state/today-workout';
import { setSession, type Session } from '@/state/session';

import { fromKg } from './sets';
import { savedSetCount, stopMessage, stoppedWorkout } from './stop';

/**
 * The server adapter, in server builds only. Loaded when first used, so no import cycle. The flag is read here
 * (not `serverBuild`) so the build folds it in this file and drops the require with the switch off
 * (see src/state/today-workout.ts).
 */
function live(): typeof import('./server') | null {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return process.env.EXPO_PUBLIC_USE_SERVER === '1' ? require('./server') : null;
}

type WorkoutScreenState = {
  /** Sets taken away with One fewer set, newest last, by exercise id (GYM-91). Plus brings the newest back. */
  removed: Record<string, PlannedSet[]>;
  /** Exercises swapped out of today's workout. Their checked sets still count when the workout is finished (Ryan, 2026-12-07). */
  swappedOut: string[];
};

let current: WorkoutScreenState = { removed: {}, swappedOut: [] };
const listeners = new Set<() => void>();

function set(change: Partial<WorkoutScreenState>) {
  current = { ...current, ...change };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useWorkoutScreenState(): WorkoutScreenState {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => current
  );
}

export function markSwappedOut(id: string) {
  if (!current.swappedOut.includes(id)) set({ swappedOut: [...current.swappedOut, id] });
}

export function pushRemoved(id: string, row: PlannedSet) {
  set({ removed: { ...current.removed, [id]: [...(current.removed[id] ?? []), row] } });
}

export function popRemoved(id: string): PlannedSet | undefined {
  const list = current.removed[id] ?? [];
  if (list.length === 0) return undefined;
  set({ removed: { ...current.removed, [id]: list.slice(0, -1) } });
  return list[list.length - 1];
}

/** The exercises swapped out of the workout in progress (the server adapter keeps them in the session). */
export function getSwappedOut(): string[] {
  return current.swappedOut;
}

/** Last time's numbers for an exercise, in the person's unit, from the history (stand-in, or the server's). */
export function lastTime(session: Session, id: string, units: 'lb' | 'kg') {
  const entry = session.history.find((item) => item.id === id);
  if (!entry) return undefined;
  return { sets: entry.sets, reps: entry.reps, weight: entry.unit === undefined ? fromKg(entry.kg, units) : entryWeight(entry, units) };
}

export function exerciseName(id: string): string {
  return exerciseById(id)?.name ?? id.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

/** Saves one exercise's rows. */
export function saveRows(id: string, rows: PlannedSet[]) {
  const today = getTodayWorkout();
  setTodayWorkout({ sets: { ...today.sets, [id]: rows } });
}

/** Starts a workout in progress with every set unchecked (GYM-88). */
export function startWorkout() {
  const today = getTodayWorkout();
  const sets: Record<string, PlannedSet[]> = {};
  for (const [id, rows] of Object.entries(today.sets)) sets[id] = rows.map((row) => ({ ...row, done: false }));
  setTodayWorkout({ sets, startedAt: Date.now() });
  set({ removed: {}, swappedOut: [] });
  setSession({ workoutInProgress: true });
}

/**
 * Finish: the workout goes to the front of today's finished list for Stats, the flag goes off and the next
 * workout starts fresh (GYM-88). Removed sets are not counted (GYM-91). The caller opens /stats?from=finish.
 * This is the mirror of reopenWorkout (src/stats/actions.ts): every picked exercise is saved with all its
 * sets, in the order picked, so Stats can put them back.
 */
export function finishWorkout(session: Session, options: { undo?: boolean } = {}): boolean {
  // Nothing to finish unless a workout is going: never saves an empty workout (validation, GYM-88).
  if (!session.workoutInProgress) return false;
  const today = getTodayWorkout();
  const exercises: FinishedWorkout['exercises'] = session.pickedExercises.map((id) => ({
    id,
    name: exerciseName(id),
    sets: setsFor(id, lastTime(session, id, today.units), today),
  }));
  // A swapped-out exercise adds only its checked sets, after today's picks.
  for (const id of current.swappedOut) {
    if (session.pickedExercises.includes(id)) continue;
    const done = (today.sets[id] ?? []).filter((row) => row.done);
    if (done.length > 0) exercises.push({ id, name: exerciseName(id), sets: done, swappedOut: true });
  }
  const groups = Array.from(new Set(exercises.map((item) => exerciseById(item.id)?.group).filter((g): g is string => Boolean(g))));
  const workout: FinishedWorkout = { name: today.name, groups, finishedAt: Date.now(), ...(today.startedAt > 0 ? { startedAt: today.startedAt } : {}), exercises };
  // Server builds: the last state of the sets is saved and the session marked finished (GYM-92.3), before the
  // record below is cleared.
  live()?.workoutEnded('finished', { session, today, swappedOut: current.swappedOut, at: workout.finishedAt });
  // What Undo on Stats needs to put the workout back exactly as it was (Ryan, 2026-12-08).
  lastFinish = options.undo ? { workout, currentExercise: today.currentExercise, removed: current.removed, at: Date.now() } : null;
  setTodayWorkout({
    finished: [workout, ...today.finished],
    sets: {},
    currentExercise: '',
    startedAt: 0,
  });
  set({ removed: {}, swappedOut: [] });
  setSession({ workoutInProgress: false });
  return true;
}

/**
 * Stop workout (GYM-92.2): Stop workout on Home, "Stop it and pick new exercises" on Home's Next bar, and
 * "Finish it now" on the Unfinished workout card (`how: 'finished'`). The sets already checked off go to the
 * front of today's finished list for Stats (only the checked ones; nothing is saved when none were checked), the
 * workout in progress ends and Home shows `message`. The muscle groups and picks stay as they were, so Home keeps
 * the groups selected. Returns how many checked sets were saved.
 */
export function stopWorkout(session: Session, options: { how?: 'stopped' | 'finished' } = {}): number {
  const how = options.how ?? 'stopped';
  // Nothing to stop unless a workout is going or one from an earlier day is still open.
  if (!session.workoutInProgress && !session.unfinishedEarlier) return 0;
  const today = getTodayWorkout();
  const at = Date.now();
  const workout = stoppedWorkout({
    sets: today.sets,
    picked: session.pickedExercises,
    swappedOut: current.swappedOut,
    name: today.name,
    startedAt: today.startedAt,
    at,
    how,
    nameOf: exerciseName,
    groupOf: (id) => exerciseById(id)?.group,
  });
  const saved = savedSetCount(workout);
  // Server builds: the last state of the sets is saved and the session marked stopped (or finished), before the
  // record below is cleared, so the adapter's own "flag went off" branch finds no session to end twice.
  live()?.workoutEnded(how, { session, today, swappedOut: current.swappedOut, at });
  lastFinish = null;
  setTodayWorkout({
    finished: workout ? [workout, ...today.finished] : today.finished,
    sets: {},
    currentExercise: '',
    startedAt: 0,
  });
  set({ removed: {}, swappedOut: [] });
  setSession({ workoutInProgress: false, unfinishedEarlier: false, resumeOrStopAsk: false, todayMessage: stopMessage(how, saved) });
  return saved;
}

/**
 * Finish undo (Ryan, 2026-12-08): after a Finish from the Workout screen, Stats offers "Workout finished. Undo"
 * for about 8 seconds and until the person leaves Stats. This keeps what Finish saved and what it cleared
 * (the open exercise and the sets waiting from One fewer set), so Undo can put the workout back as it was.
 */
export type FinishUndo = { workout: FinishedWorkout; currentExercise: string; removed: Record<string, PlannedSet[]>; at: number };

let lastFinish: FinishUndo | null = null;

/** How long Undo stays on Stats after Finish, in milliseconds. */
export const undoMs = 8000;

export function getFinishUndo(): FinishUndo | null {
  return lastFinish;
}

export function clearFinishUndo() {
  lastFinish = null;
}

/** Undo puts back the sets waiting from One fewer set, which Finish cleared. */
export function restoreRemoved(removed: Record<string, PlannedSet[]>) {
  set({ removed });
}

/** A typed set count forgets the sets waiting from One fewer set (Ryan, 2026-12-07). */
export function clearRemoved(id: string) {
  if (current.removed[id]?.length) set({ removed: { ...current.removed, [id]: [] } });
}

// ---- on-phone memory (GYM-257) --------------------------------------------------------------------------------
// With the server switch off, src/state/remember.ts saves this record on the phone after every change and puts
// it back when the app opens. These are the only doors it uses.

export type { WorkoutScreenState };

export function getWorkoutScreenState(): WorkoutScreenState {
  return current;
}

export function subscribeWorkoutScreenState(listener: () => void): () => void {
  return subscribe(listener);
}

/** Puts back the removed sets and swapped-out exercises of the workout in progress. */
export function restoreWorkoutScreenState(state: WorkoutScreenState) {
  set(state);
}
