/** Workout history as JSON (GYM-429, GYM-430). */

import { layoutVersion, type FileWorkout, type OutWorkout } from './layout';

/** What is wrong with the whole file, in words for the person. */
export class FileTrouble extends Error {}

export const newerFile = 'This file was made by a newer version of LiftOnRecord. Update the app, then import it.';

export function writeJson(workouts: OutWorkout[], exportedAt: string): string {
  const file = {
    app: 'LiftOnRecord',
    layout: layoutVersion,
    exportedAt,
    workouts: workouts.map((workout) => ({
      name: workout.name,
      date: workout.date,
      start: workout.start,
      finish: workout.finish,
      ...(workout.exactStart ? { exactStart: workout.exactStart } : {}),
      exactFinish: workout.exactFinish,
      ...(workout.stoppedEarly ? { stoppedEarly: true } : {}),
      exercises: workout.exercises.map((exercise) => ({
        name: exercise.name,
        id: exercise.id,
        ...(exercise.swappedOut ? { swappedOut: true } : {}),
        sets: exercise.sets.map((set) => ({
          ...(set.minutes === undefined ? { sets: set.sets, reps: set.reps, weight: set.weight, unit: set.unit } : { minutes: set.minutes, unit: set.unit }),
          ...(set.half ? { half: true } : {}),
          ...(set.done ? {} : { done: false }),
        })),
      })),
    })),
  };
  return JSON.stringify(file, null, 1);
}

type Loose = Record<string, unknown>;
const record = (value: unknown): Loose => (typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Loose) : {});
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

export function readJson(text: string): FileWorkout[] {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new FileTrouble('This JSON file is damaged and can’t be read.');
  }
  const file = record(raw);
  if (typeof file.layout === 'number' && file.layout > layoutVersion) throw new FileTrouble(newerFile);
  if (!Array.isArray(raw) && !Array.isArray(file.workouts)) throw new FileTrouble('This JSON file has no list of workouts in it.');
  return (Array.isArray(raw) ? raw : list(file.workouts)).map((item, at) => {
    const workout = record(item);
    const where = `Workout ${at + 1}`;
    return {
      where,
      name: workout.name,
      date: workout.date,
      start: workout.start,
      finish: workout.finish,
      exactStart: workout.exactStart,
      exactFinish: workout.exactFinish,
      stoppedEarly: workout.stoppedEarly,
      exercises: list(workout.exercises).map((entry, index) => {
        const exercise = record(entry);
        const place = `${where}, exercise ${index + 1}`;
        return {
          where: place,
          id: exercise.id,
          name: exercise.name,
          swappedOut: exercise.swappedOut,
          sets: list(exercise.sets).map((line, row) => {
            const set = record(line);
            return { where: `${place}, line ${row + 1}`, sets: set.sets, weight: set.weight, unit: set.unit, reps: set.reps, minutes: set.minutes, half: set.half, done: set.done };
          }),
        };
      }),
    };
  });
}
