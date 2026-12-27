/**
 * The finish path's rules (GYM-253): the records a workout set, the sets left unchecked, an empty workout, and
 * the words of the Undo bar. No imports but the module itself, so `node --test` runs it after a plain compile
 * (scripts/check-stats-server.py).
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { nothingLogged, recordsIn, savedWhere, undoBarText, unloggedSets } from './finish';

const set = (weight: number, reps: number, done = true) => ({ weight, reps, done });

/** Today's workout at `finishedAt`, with its exercises. */
const todayWorkout = (key: string, finishedAt: number, exercises: { id: string; name: string; sets: { weight: number; reps: number; done: boolean }[] }[]) => ({
  key,
  daysAgo: 0,
  exercises,
  today: { finishedAt },
});

const older = (key: string, daysAgo: number, exercises: { id: string; name: string; sets: { weight: number; reps: number; done: boolean }[] }[]) => ({
  key,
  daysAgo,
  exercises,
});

const bench = (sets: { weight: number; reps: number; done: boolean }[]) => ({ id: 'bench', name: 'Barbell Bench Press', sets });
const pushUp = (sets: { weight: number; reps: number; done: boolean }[]) => ({ id: 'push-up', name: 'Push-up', sets });

test('a heavier checked set than any earlier workout is a record (GYM-253)', () => {
  const shown = todayWorkout('today-2', 2, [bench([set(150, 8), set(160, 6)])]);
  const before = older('history-7', 7, [bench([set(155, 8)])]);
  const records = recordsIn(shown, [shown, before]);
  assert.equal(records.length, 1);
  assert.equal(records[0].id, 'bench');
  assert.deepEqual(records[0].now, set(160, 6));
  assert.deepEqual(records[0].before, set(155, 8));
});

test('the same weight for more reps is a record; for fewer reps it is not', () => {
  const past = older('history-7', 7, [bench([set(155, 8)])]);
  const more = todayWorkout('today-2', 2, [bench([set(155, 9)])]);
  assert.equal(recordsIn(more, [more, past]).length, 1);
  const fewer = todayWorkout('today-3', 3, [bench([set(155, 7)])]);
  assert.equal(recordsIn(fewer, [fewer, past]).length, 0);
});

test('a first time is not a record, and neither is an unchecked set or a bodyweight set', () => {
  const first = todayWorkout('today-1', 1, [bench([set(200, 5)])]);
  assert.deepEqual(recordsIn(first, [first]), []);
  const past = older('history-7', 7, [bench([set(100, 5)]), pushUp([set(0, 10)])]);
  const unchecked = todayWorkout('today-2', 2, [bench([set(300, 5, false)])]);
  assert.deepEqual(recordsIn(unchecked, [unchecked, past]), []);
  const body = todayWorkout('today-3', 3, [pushUp([set(0, 30)])]);
  assert.deepEqual(recordsIn(body, [body, past]), []);
});

test('only workouts before this one count, today and earlier days alike', () => {
  const past = older('history-7', 7, [bench([set(150, 8)])]);
  const earlierToday = todayWorkout('today-1', 1, [bench([set(170, 8)])]);
  const shown = todayWorkout('today-2', 2, [bench([set(160, 8)])]);
  // 160 beats yesterday's 150 but not this morning's 170, so it is no record.
  assert.deepEqual(recordsIn(shown, [shown, earlierToday, past]), []);
  // The same sets finished before this morning's workout would be a record.
  const first = todayWorkout('today-0', 0, [bench([set(160, 8)])]);
  assert.equal(recordsIn(first, [first, earlierToday, past]).length, 1);
});

test('a record is found for each exercise that set one', () => {
  const past = older('history-7', 7, [bench([set(150, 8)]), pushUp([set(20, 10)])]);
  const shown = todayWorkout('today-2', 2, [bench([set(160, 8)]), pushUp([set(25, 10)])]);
  assert.deepEqual(
    recordsIn(shown, [shown, past]).map((record) => record.id),
    ['bench', 'push-up']
  );
});

test('unloggedSets counts every planned set that was not checked off', () => {
  const workout = todayWorkout('today-1', 1, [bench([set(150, 8), set(150, 8, false), set(150, 8, false)]), pushUp([set(0, 10)])]);
  assert.equal(unloggedSets(workout), 2);
  assert.equal(unloggedSets(todayWorkout('today-2', 2, [bench([set(150, 8)])])), 0);
  assert.equal(unloggedSets(todayWorkout('today-3', 3, [])), 0);
});

test('nothingLogged is true only when no set at all was checked off', () => {
  assert.equal(nothingLogged(todayWorkout('today-1', 1, [bench([set(150, 8, false), set(150, 8, false)])])), true);
  assert.equal(nothingLogged(todayWorkout('today-2', 2, [bench([set(150, 8, false)]), pushUp([set(0, 10)])])), false);
  assert.equal(nothingLogged(todayWorkout('today-3', 3, [])), true);
});

test('the bar after Finish counts the unfinished sets, one set in the singular (GYM-72: no confirm step)', () => {
  assert.equal(undoBarText(0), 'Workout finished.');
  assert.equal(undoBarText(-1), 'Workout finished.');
  assert.equal(undoBarText(1), '1 set unfinished');
  assert.equal(undoBarText(3), '3 sets unfinished');
});

test('savedWhere says the phone, not the cloud, and nothing once workouts are saved online (GYM-397)', () => {
  assert.equal(savedWhere(false, false)?.title, 'Saved on this phone only');
  assert.match(savedWhere(false, false)?.detail ?? '', /not in the cloud/);
  assert.equal(savedWhere(true, false)?.title, 'Saved in this browser only');
  assert.equal(savedWhere(false, true), null);
  assert.equal(savedWhere(true, true), null);
});
