/**
 * "Last time" from the phone's own finished workouts (GYM-257). With the server switch off there is no server
 * history, so the lines Home, Your workout and the Workout screen read (session.history) are worked out from the
 * workouts finished on this phone, with the same code the server build uses for its history
 * (historyFromSessions in ../domain): one line per exercise from its newest workout, counting checked sets only.
 *
 * Pure functions, no React Native imports (remember.test.ts runs them).
 */

import type { HistoryEntry } from '../../home/history';
import type { FinishedWorkout } from '../../state/today-workout';
import { historyFromSessions, localDay, type HistorySession } from '../domain';

import type { Units } from './shape';

/**
 * A history line made from a workout on this phone. `perSet` is every checked set in order, each weight as typed
 * with its unit: the shape GYM-916 (last time's numbers per set) reads, so each set opens at that same set's
 * numbers once that change is merged. Until then the heaviest set's numbers are used for every set, as before.
 */
export type PhoneHistoryLine = HistoryEntry & {
  onPhone: true;
  perSet: { weight: number; unit: Units; reps: number; half?: boolean }[];
};

/**
 * One line per exercise, most recent first. `unitOf` gives the unit a workout's weights were typed in.
 * `today` is the person's own day as YYYY-MM-DD.
 */
export function phoneHistory(finished: readonly FinishedWorkout[], unitOf: (workout: FinishedWorkout) => Units, today: string): PhoneHistoryLine[] {
  const newestFirst = [...finished].sort((a, b) => b.finishedAt - a.finishedAt);
  const byId = new Map<string, FinishedWorkout>();
  const sessions: HistorySession[] = newestFirst.map((workout) => {
    const id = String(workout.finishedAt);
    byId.set(id, workout);
    const unit = unitOf(workout);
    return {
      id,
      day: localDay(workout.finishedAt),
      set_logs: workout.exercises.flatMap((exercise) =>
        exercise.sets.map((set, index) => ({ exercise_id: exercise.id, set_number: index + 1, weight: set.weight, unit, reps: set.reps, half: set.half === true, done: set.done }))
      ),
    };
  });
  return historyFromSessions(sessions, today).map((item) => {
    const workout = byId.get(item.sessionId);
    const exercise = workout?.exercises.find((entry) => entry.id === item.exerciseId);
    const done = (exercise?.sets ?? []).filter((set) => set.done);
    return {
      id: item.exerciseId,
      name: exercise?.name || item.exerciseId,
      daysAgo: item.daysAgo,
      onPhone: true,
      sets: item.sets,
      reps: item.reps,
      kg: item.kg,
      weight: item.weight,
      unit: item.unit,
      perSet: done.map((set, index) => ({ weight: set.weight, unit: item.unit, reps: set.reps, ...(set.half && index === done.length - 1 ? { half: true } : {}) })),
    };
  });
}

/**
 * The history the screens read: this phone's lines, then the lines that were there before (the stand-in examples)
 * for exercises not yet done on this phone. Most recent first, and an exercise is listed once.
 */
export function mergeHistory(phone: readonly PhoneHistoryLine[], base: readonly HistoryEntry[]): HistoryEntry[] {
  const done = new Set(phone.map((line) => line.id));
  const rest = base.filter((line) => !line.onPhone && !done.has(line.id));
  return [...phone, ...rest].sort((a, b) => a.daysAgo - b.daysAgo);
}
