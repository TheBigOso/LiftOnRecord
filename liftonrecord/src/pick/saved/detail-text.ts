/**
 * Words for the saved workout detail screen and its Share (GYM-249): the sets line under each exercise,
 * the last done line, and the text Share sends.
 */

import { areTimes, minutesIn, timeText } from '@/exercises/timed';
import { exerciseName } from '@/workout/store';
import type { PlannedSet } from '@/state/today-workout';

import { convertWeight, dayText, savedTitle, type SavedWorkout } from './saved-store';

/** "4 sets", "4.5 sets" (the last row a half set, GYM-138) or "1 set". */
function setCount(sets: PlannedSet[]): string {
  const count = sets.length - (sets[sets.length - 1]?.half ? 0.5 : 0);
  return `${count} ${count === 1 ? 'set' : 'sets'}`;
}

function weightText(weight: number, unit: 'lb' | 'kg'): string {
  return weight > 0 ? `${weight} ${unit}` : 'bodyweight';
}

/**
 * One exercise's sets in today's unit: "4 sets of 8 at 155 lb", "3 sets of 8, bodyweight", or each row
 * ("8 at 155 lb, 6 at 165 lb") when the rows differ. With `withWeights` false the weights are left out.
 */
export function setsLine(sets: PlannedSet[], from: 'lb' | 'kg', to: 'lb' | 'kg', withWeights = true): string {
  if (sets.length === 0) return 'No sets';
  if (areTimes(sets)) return timeText(minutesIn(sets));
  const rows = sets.map((set) => ({ reps: set.reps, weight: convertWeight(set.weight, from, to) }));
  const same = rows.every((row) => row.reps === rows[0].reps && (!withWeights || row.weight === rows[0].weight));
  if (same) {
    const head = `${setCount(sets)} of ${rows[0].reps}`;
    if (!withWeights) return head;
    return rows[0].weight > 0 ? `${head} at ${weightText(rows[0].weight, to)}` : `${head}, bodyweight`;
  }
  if (!withWeights) return `${setCount(sets)}: ${rows.map((row) => row.reps).join(', ')} reps`;
  return rows.map((row) => `${row.reps} at ${weightText(row.weight, to)}`).join(', ');
}

/** "Last done 5 Dec" or "Not done yet". */
export function lastDoneText(day: string | undefined): string {
  return day ? `Last done ${dayText(day)}` : 'Not done yet';
}

/**
 * What Share sends: the name, muscle groups and each exercise with its sets and reps. Weights stay out, as
 * GYM-25 asks unless the person chooses to include them (that choice comes with the real share link).
 */
export function shareText(workout: SavedWorkout): string {
  const lines = workout.exercises.map((exercise) => `${exerciseName(exercise.id)}: ${setsLine(exercise.sets, workout.units, workout.units, false)}`);
  return [savedTitle(workout), workout.groups.join(', '), '', ...lines, '', 'From my saved workouts on Lift On Record'].join('\n');
}
