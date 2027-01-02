/**
 * What Stop workout keeps (GYM-92.2): the sets already checked off, as a workout for Stats and history.
 * Plain function with no app imports, so the node unit test (stop.test.ts) can run it. stopWorkout in
 * src/workout/store.ts calls it with the record and saves what it returns.
 */

import type { FinishedWorkout, PlannedSet } from '@/state/today-workout';

export type StopInput = {
  /** Today's sets by exercise id (today-workout `sets`). */
  sets: Record<string, PlannedSet[]>;
  /** Today's picks in the order picked (session `pickedExercises`). */
  picked: string[];
  /** Exercises swapped out during the workout; their checked sets still count. */
  swappedOut: string[];
  /** The workout's name from Your workout, empty when it has none. */
  name: string;
  /** When the workout started, 0 when unknown. */
  startedAt: number;
  /** When it was stopped. */
  at: number;
  /** 'stopped' for Stop workout, 'finished' for "Finish it now" on the Unfinished workout card. */
  how: 'stopped' | 'finished';
  nameOf: (id: string) => string;
  groupOf: (id: string) => string | undefined;
  /** The unit the weights are in. */
  units?: 'lb' | 'kg';
  /** The time each exercise had, by id, in milliseconds (GYM-487). */
  times?: Record<string, number>;
};

/**
 * The workout to save when a workout is stopped: every picked exercise with at least one checked set, in the
 * order picked, then swapped-out exercises with checked sets, each with only its checked sets. Returns null when
 * nothing was checked off, so an empty workout is never saved.
 */
export function stoppedWorkout(input: StopInput): FinishedWorkout | null {
  const exercises: FinishedWorkout['exercises'] = [];
  const seen = new Set<string>();
  const add = (id: string, swappedOut: boolean) => {
    if (seen.has(id)) return;
    seen.add(id);
    const done = (input.sets[id] ?? []).filter((row) => row.done).map((row) => ({ ...row }));
    if (done.length === 0) return;
    exercises.push({ id, name: input.nameOf(id), sets: done, ...(swappedOut ? { swappedOut: true } : {}), ...(input.times?.[id] ? { tookMs: input.times[id] } : {}) });
  };
  for (const id of input.picked) add(id, false);
  for (const id of input.swappedOut) add(id, true);
  if (exercises.length === 0) return null;
  const groups = Array.from(new Set(exercises.map((item) => input.groupOf(item.id)).filter((g): g is string => Boolean(g))));
  return {
    name: input.name,
    groups,
    finishedAt: input.at,
    ...(input.startedAt > 0 && input.startedAt < input.at ? { startedAt: input.startedAt } : {}),
    exercises,
    ...(input.how === 'stopped' ? { stopped: true } : {}),
    ...(input.units ? { units: input.units } : {}),
  };
}

/** How many sets were saved (a half set counts as one row here, as checked rows). */
export function savedSetCount(workout: FinishedWorkout | null): number {
  return workout ? workout.exercises.reduce((sum, item) => sum + item.sets.length, 0) : 0;
}

/** The line Home shows after a stop (GYM-92: "a message says the workout was stopped"). */
export function stopMessage(how: 'stopped' | 'finished', saved: number): string {
  const head = how === 'stopped' ? 'Workout stopped.' : 'Workout finished.';
  if (saved === 0) return `${head} No sets were checked off, so nothing was saved.`;
  return `${head} ${saved === 1 ? '1 checked set' : `${saved} checked sets`} saved to Stats.`;
}
