/**
 * Takes the sample saved workouts back out of a phone that already stored them (GYM-474). Until Pixel build 1.7 every
 * build started with two, Push day and one without a name, plus three under Recently removed, and the phone saved them
 * beside the person's own. A sample the person renamed, edited or trained with is theirs by now and stays.
 *
 * Kept free of imports that run, so the node test (samples.test.ts) loads it on its own.
 */

import type { SavedStore, SavedWorkout } from './saved-store';

type Kept = Pick<SavedStore, 'saved' | 'removed' | 'lastDone'>;

/** The ids of the sample workouts that stood under Recently removed. */
const removedSamples = ['rw-1', 'rw-2', 'rw-3'];

function untouched(workout: SavedWorkout, sample: SavedWorkout): boolean {
  return (
    workout.name === sample.name &&
    workout.units === sample.units &&
    workout.exercises.length === sample.exercises.length &&
    workout.exercises.every((exercise, at) => {
      const other = sample.exercises[at];
      return (
        exercise.id === other.id &&
        exercise.sets.length === other.sets.length &&
        exercise.sets.every((set, index) => set.weight === other.sets[index].weight && set.reps === other.sets[index].reps)
      );
    })
  );
}

export function withoutSamples(part: Kept, samples: SavedWorkout[], sampleLastDone: Record<string, string>): Kept {
  const isSample = (workout: SavedWorkout) => {
    const sample = samples.find((item) => item.id === workout.id);
    return !!sample && untouched(workout, sample) && part.lastDone[workout.id] === sampleLastDone[workout.id];
  };
  const gone = part.saved.filter(isSample).map((workout) => workout.id);
  return {
    saved: part.saved.filter((workout) => !gone.includes(workout.id)),
    removed: part.removed.filter((entry) => !removedSamples.includes(entry.workout.id)),
    lastDone: Object.fromEntries(Object.entries(part.lastDone).filter(([id]) => !gone.includes(id))),
  };
}
