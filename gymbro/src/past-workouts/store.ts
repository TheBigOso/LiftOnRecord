/**
 * The person's corrections to their workout history (GYM-912), kept on the device: workouts logged for a missed day,
 * edited workouts and removed ones (see logic.ts). Every screen that lists workouts puts this log on top of the
 * shared list with useWorkoutList(), so Stats, the calendar, the week strip and Your stats all show the corrected
 * workouts. Like the rest of the stand-in it starts empty on reload.
 *
 * In a server build (./server.ts) a logged workout, an edit to it, a remove and an Undo are also written through the
 * sync engine: saved on the phone at once, sent once there is a signal, never twice (src/sync/domain-past.ts).
 *
 * Renders read the log through usePastLog() (the React Compiler cannot see a plain module read); getPastLog() is for
 * presses only.
 */

import { useSyncExternalStore } from 'react';

import type { HistoryEntry } from '@/home/history';
import type { FinishedWorkout } from '@/state/today-workout';
import { allWorkouts, type StatsWorkout } from '@/stats/data';

import { applyPastLog, emptyLog, removeFromLog, saveToLog, undoRemove, type PastLog, type PastWorkout } from './logic';

// Read here, not through serverBuild: the build inlines this exact expression, so a switch-off build drops the
// require and all the server code behind it (check-sync.py step 4).
const live: typeof import('./server') | null =
  process.env.EXPO_PUBLIC_USE_SERVER === '1'
    ? // eslint-disable-next-line @typescript-eslint/no-require-imports
      require('./server')
    : null;

export type PastState = PastLog & {
  /** The workout just removed, for the Undo bar on the list. Null when none. */
  justRemoved: { key: string; title: string } | null;
};

let current: PastState = { ...emptyLog, justRemoved: null };
const listeners = new Set<() => void>();

function set(next: PastState) {
  current = next;
  listeners.forEach((listener) => listener());
}

export function getPastLog(): PastState {
  return current;
}

export function usePastLog(): PastState {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => current,
    () => current
  );
}

/** A new key for a workout logged for a missed day. */
export function newLoggedKey(): string {
  return `logged-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

/** Saves an edited or newly logged workout. Stats and records are worked out again from it straight away. */
export function savePast(workout: PastWorkout) {
  set({ ...saveToLog(current, workout), justRemoved: null });
  if (workout.key.startsWith('logged-')) void live?.writePast(workout);
}

/** Removes a workout; the list shows "Workout removed" with Undo. */
export function removeFromList(key: string, title: string) {
  set({ ...removeFromLog(current, key), justRemoved: { key, title } });
  if (key.startsWith('logged-')) void live?.removePast(key);
}

/** Undo: the workout comes back exactly as it was. */
export function undoRemovePast() {
  const removed = current.justRemoved;
  if (!removed) return;
  set({ ...undoRemove(current, removed.key), justRemoved: null });
  if (removed.key.startsWith('logged-')) void live?.restorePast(removed.key);
}

/** Closes the Undo bar (the workout stays removed). */
export function closeUndo() {
  if (current.justRemoved) set({ ...current, justRemoved: null });
}

/** The shared list of workouts with the person's corrections on top, newest first. */
export function correctedWorkouts(finished: FinishedWorkout[], history: HistoryEntry[], units: 'lb' | 'kg', log: PastLog, today: string): StatsWorkout[] {
  return applyPastLog(allWorkouts(finished, history, units), log, units, today);
}

/** For tests: back to an empty log. */
export function resetPastLog() {
  set({ ...emptyLog, justRemoved: null });
}
