/**
 * The test build's stand-in for the training adapter's reads (GYM-226): `?server=stand-in` on a web test build makes
 * the Workout and Stats screens take the server path with the switch off, so the proof pictures and check-records-screens.py
 * can show a record message and the "compared with last time" line read from server-shaped rows. It answers what
 * set_records and compare_with_last (migration 2040) would, worked out from the copy on the device. Loaded only by
 * ./training-reads.ts inside a test build test, so no release bundle has it.
 */

import { entryWeight } from '@/home/history';
import { getSession } from '@/state/session';
import { getTodayWorkout, setsFor, type FinishedWorkout } from '@/state/today-workout';
import { allWorkouts, lastTime as statsLastTime, type StatsWorkout } from '@/stats/data';

import { lastTimeOnDevice } from './compare';
import { deviceRows, type CompareRow } from './compare-last';
import { recordsFromEarlier, type BeatenRecord, type EarlierSet } from './records-text';
import { fromKg } from './sets';
import { lastTime } from './store';

function listed(): StatsWorkout[] {
  const today = getTodayWorkout();
  return allWorkouts(today.finished, getSession().history, today.units);
}

function rowsOf(id: string) {
  const today = getTodayWorkout();
  return setsFor(id, lastTime(getSession(), id, today.units), today);
}

/** set_records for set `setNumber` (from 1) of the workout in progress. */
export async function recordsAfterCheck(exerciseId: string, setNumber: number): Promise<BeatenRecord[]> {
  const units = getTodayWorkout().units;
  const rows = rowsOf(exerciseId);
  const set = rows[setNumber - 1];
  if (!set || !set.done) return [];
  const session = getSession();
  // Earlier workouts: today's finished ones with their exact sets, then the history read as each set's "Last time" line.
  const earlier: EarlierSet[] = allWorkouts(getTodayWorkout().finished, [], units).flatMap((workout) =>
    workout.exercises.filter((exercise) => exercise.id === exerciseId).flatMap((exercise) => exercise.sets.filter((s) => s.done).map((s) => ({ weight: s.weight, reps: s.reps, daysAgo: workout.daysAgo })))
  );
  for (const entry of session.history.filter((item) => item.id === exerciseId)) {
    earlier.push({ weight: entry.unit === undefined ? fromKg(entry.kg, units) : entryWeight(entry, units), reps: entry.reps, daysAgo: entry.daysAgo });
  }
  rows.slice(0, setNumber - 1).forEach((s) => s.done && earlier.push({ weight: s.weight, reps: s.reps, daysAgo: 0 }));
  return recordsFromEarlier(set, earlier, units);
}

/** compare_with_last for the workout in progress: every exercise with a checked set. */
export async function compareNow(): Promise<CompareRow[]> {
  const today = getTodayWorkout();
  const session = getSession();
  return Object.keys(today.sets).flatMap((id) => deviceRows(id, rowsOf(id), lastTimeOnDevice(session, today, id), today.units));
}

/** compare_with_last for a finished workout of today (Stats). */
export async function compareForFinished(finished: FinishedWorkout): Promise<CompareRow[]> {
  const units = getTodayWorkout().units;
  const workouts = listed();
  const shown = workouts.find((workout) => workout.today === finished);
  if (!shown) return [];
  return shown.exercises.flatMap((exercise) => deviceRows(exercise.id, exercise.sets, statsLastTime(workouts, shown, exercise.id)?.sets, units));
}
