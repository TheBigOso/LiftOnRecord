/**
 * Share this workout from the summary after Finish (GYM-253). No share package is added: it uses the share
 * helper the saved workout detail screen already has (src/pick/saved/share.ts, GYM-249), which opens the share
 * sheet on a phone and in a browser that has one, and copies the text otherwise.
 *
 * The text names the workout, its exercises and their set counts, never the weights, the same rule as the
 * Share to friends' activity switch. GYM-25's share link and QR code replace it later.
 */

import { shareAsText, type ShareResult } from '@/pick/saved/share';

import { timeText } from '@/exercises/timed';

import { doneCount, minutesText, numberText, timeDone, timedExercise, type StatsWorkout } from './data';

/** "Workout done on Lift On Record: Chest and Arms, Dec 12. 3 exercises, 8 sets in 45 min." plus one line per exercise. */
export function finishedText(workout: StatsWorkout): string {
  const done = workout.exercises.filter((exercise) => doneCount(exercise) > 0 || timeDone(exercise) > 0);
  const sets = done.reduce((sum, exercise) => sum + doneCount(exercise), 0);
  const head = `Workout done on Lift On Record: ${workout.name}. ${numberText(done.length)} ${done.length === 1 ? 'exercise' : 'exercises'}${sets > 0 ? `, ${numberText(sets)} ${sets === 1 ? 'set' : 'sets'}` : ''} in ${minutesText(workout.minutes)}.`;
  const lines = done.map((exercise) => {
    if (timedExercise(exercise)) return `${exercise.name}: ${timeText(timeDone(exercise))}`;
    const count = doneCount(exercise);
    return `${exercise.name}: ${numberText(count)} ${count === 1 ? 'set' : 'sets'}`;
  });
  return [head, ...lines].join('\n');
}

/** Opens the share sheet, or copies the text. Resolves to what to tell the person. */
export async function shareFinished(workout: StatsWorkout): Promise<ShareResult> {
  return shareAsText(finishedText(workout));
}
