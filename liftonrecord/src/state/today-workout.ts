/**
 * Today's workout, shared by Pick exercises (Your workout), the Workout screen and Stats (GYM-83, GYM-88, GYM-89, GYM-90, GYM-92).
 * Which exercises are picked lives in the session (`pickedExercises`, in the order picked). This record holds
 * everything about them: each set's weight and reps, which sets are checked off, the workout's name, the person's
 * standard sets and reps, and the finished workouts of today. Reset on reload, like the rest of the stand-in.
 * The server (GYM-18, GYM-54, GYM-83.1) replaces it.
 *
 * Renders must read the record through useTodayWorkout() and pass it on (for example to setsFor or startingSets
 * as `workout`). The React Compiler caches values worked out in a render, and a plain module read like
 * getTodayWorkout() is not an input it can see, so a render that reads it directly can keep showing old numbers.
 * getTodayWorkout() is for presses and effects only.
 */

import { useSyncExternalStore } from 'react';

import { isTimed, startFor, timedRows } from '@/exercises/timed';
import type { ExerciseClock } from '@/workout/times';

export type PlannedSet = {
  /** Weight in the person's unit (`units`). 0 is bodyweight. One decimal allowed, typed only. */
  weight: number;
  /** Reps, 1 to 999. One decimal allowed, typed only. */
  reps: number;
  /** Checked off on the Workout screen (GYM-88). Never set on Your workout. */
  done: boolean;
  /** The last row of a half set, like the 5th row of 4.5 sets (GYM-138). */
  half?: boolean;
  /** An exercise logged by time (GYM-471): how many minutes. Its weight and reps are then 0. */
  minutes?: number;
  /** When it was checked off (Date.getTime()), and how long after the set before it, in milliseconds (GYM-484). Missing when not known. */
  doneAt?: number;
  betweenMs?: number;
};

export type FinishedWorkout = {
  name: string;
  groups: string[];
  /** When it was finished, as a Date.getTime() number. */
  finishedAt: number;
  /** When it was started (today-workout.startedAt at Finish), as a Date.getTime() number. Stats measures time training with it. */
  startedAt?: number;
  /** The total time was typed in by hand, so it is shown as typed (GYM-485). */
  timeEdited?: boolean;
  /**
   * Today's picks in the order picked, then any exercise swapped out during the workout (`swappedOut`), with only
   * its checked sets. `tookMs` is the time it had, in milliseconds (GYM-487). A swapped-out exercise is counted here but is not put back into the picks when reopened.
   */
  exercises: { id: string; name: string; sets: PlannedSet[]; swappedOut?: boolean; tookMs?: number }[];
  /** The unit its weights are in (GYM-432, GYM-202). Missing on a workout from before: then it is the app's unit. */
  units?: 'lb' | 'kg';
  /** Ended with Stop workout (GYM-92.2): it holds only the sets that were checked off. */
  stopped?: boolean;
};

export type TodayWorkout = {
  /** Optional name from Your workout (GYM-192). Empty means it is listed by its muscle groups and date. */
  name: string;
  /** Sets for each picked exercise, by exercise id. Missing means "not set yet": use `startingSets`. */
  sets: Record<string, PlannedSet[]>;
  /** The exercise open on the Workout screen, by id. Empty means the first picked one. */
  currentExercise: string;
  /** When the workout in progress started (Date.getTime()), 0 when none. `session.workoutInProgress` stays the flag the frame reads. */
  startedAt: number;
  /** When a set was last checked off, 0 when unknown (GYM-462). A time from before `startedAt` belongs to an earlier workout. */
  lastEntryAt: number;
  /** The time each exercise has had (GYM-487). Read it with clockOf: it can be from an earlier workout. */
  exerciseClock?: ExerciseClock;
  /** A finished workout that was opened again: when that was, and when it had ended (GYM-462). */
  reopened?: { at: number; end: number };
  /** Standard sets and reps panel (GYM-89, GYM-183). */
  standardSets: number;
  standardReps: number;
  /** Per-set reps for styles like Pyramid (10, 8, 6, 4, 2) and Reverse pyramid (2, 4, 6, 8, 10). */
  standardRepsPerSet?: number[];
  useLastTime: boolean;
  useStandard: boolean;
  units: 'lb' | 'kg';
  /** Workouts finished today, newest first. Stats (screen 6) reads the first one. */
  finished: FinishedWorkout[];
  /** `finishedAt` of the workout Finish just saved, 0 when none: the page after Finish stays on it when its date changes (GYM-461). */
  justFinished: number;
};

let current: TodayWorkout = {
  name: '',
  sets: {},
  currentExercise: '',
  startedAt: 0,
  lastEntryAt: 0,
  standardSets: 4,
  standardReps: 10,
  useLastTime: true,
  useStandard: true,
  units: 'lb',
  finished: [],
  justFinished: 0,
};

const listeners = new Set<() => void>();

export function setTodayWorkout(change: Partial<TodayWorkout>) {
  current = { ...current, ...change };
  listeners.forEach((listener) => listener());
}

export function getTodayWorkout(): TodayWorkout {
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** For the server adapter (src/workout/server.ts): told after every change. Screens use useTodayWorkout(). */
export function subscribeTodayWorkout(listener: () => void) {
  return subscribe(listener);
}

export function useTodayWorkout(): TodayWorkout {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => current
  );
}

/** What was done last time: the count of sets with the heaviest one, and each checked set when they are known. */
export type LastTime = { sets: number; reps: number; weight: number; rows?: { weight: number; reps: number; half?: boolean; minutes?: number }[] };

/**
 * The sets an exercise starts with when it has none yet (GYM-183): last time's numbers when
 * "Use what I did last time" is on and there is a last time, else the standard sets and reps at weight 0.
 * Each set gets its own weight and reps from last time when they are known (GYM-376).
 */
export function startingSets(last: LastTime | undefined, workout: TodayWorkout = current): PlannedSet[] {
  const useLast = workout.useLastTime && last;
  if (useLast && last.rows?.length) return last.rows.map((row) => ({ weight: row.weight, reps: row.reps, done: false, ...(row.half ? { half: true } : {}), ...(row.minutes === undefined ? {} : { minutes: row.minutes }) }));
  const from = useLast ? last : { sets: workout.standardSets, reps: workout.standardReps, weight: 0 };
  const perSet = useLast ? undefined : workout.standardRepsPerSet;
  const whole = Math.floor(from.sets);
  const rows: PlannedSet[] = Array.from({ length: whole }, (_, index) => ({
    weight: from.weight,
    reps: perSet?.[index] ?? from.reps,
    done: false,
  }));
  if (from.sets > whole) rows.push({ weight: from.weight, reps: perSet?.[whole] ?? from.reps, done: false, half: true });
  return rows;
}

/** One exercise's sets: the ones set already, or its starting sets. One logged by time gets its time (GYM-471). */
export function setsFor(id: string, last?: LastTime, workout: TodayWorkout = current): PlannedSet[] {
  if (isTimed(id)) return timedRows(workout.sets[id], workout.useLastTime ? last?.rows : undefined, startFor(id));
  return workout.sets[id] ?? startingSets(last, workout);
}

/**
 * Server builds only (server wave 2, GYM-92.3): the training adapter mirrors today's picks, stars, the workout in
 * progress and the standard to the server once someone is signed in, and pulls them after a sign-in. It starts
 * after this module has loaded (no import cycle). With a half-filled .env the adapter checks isServerOn() and
 * does nothing.
 *
 * The test reads process.env.EXPO_PUBLIC_USE_SERVER itself rather than `serverBuild` from @/server/gate: the
 * build writes the value into each file (build-tools/inline-test-flag.js), so here the test becomes '' === '1' and
 * Metro drops the branch and its require() before it collects dependencies. An imported constant is not folded
 * across files, so `serverBuild ? require(...)` would still pull the whole server layer into a switch-off bundle.
 */
if (process.env.EXPO_PUBLIC_USE_SERVER === '1') {
  setTimeout(() => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    (require('@/workout/server') as typeof import('@/workout/server')).startTrainingSync();
  }, 0);
}
