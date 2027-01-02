/// <reference types="node" />
/**
 * Node unit test for workout/times.ts and workout/edit-times.ts (GYM-484, GYM-485, GYM-487): what each exercise and each
 * set gets, and changing those times afterwards. Run with scripts/check-workout-times.py.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { timesDraft, withTimes } from './edit-times';
import { between, charge, clockOf, lastDoneAt, moveTime, shiftSets, stampSets } from './times';

const T = 1_700_000_000_000;
const row = (done = false, more = {}) => ({ weight: 50, reps: 10, done, ...more });

test('whole seconds of the clock, never below zero', () => {
  assert.equal(between(T + 900, T + 1100), 1000);
  assert.equal(between(T, T + 999), 0);
  assert.equal(between(T + 5000, T), 0);
});

test('the time between sets, in order, out of order, and checked again', () => {
  let rows = stampSets([row(), row(), row()], [row(true), row(), row()], T);
  assert.deepEqual(rows[0], row(true, { doneAt: T }));
  rows = stampSets(rows, [rows[0], rows[1], row(true)], T + 90_000);
  assert.equal((rows[2] as { betweenMs?: number }).betweenMs, 90_000);
  rows = stampSets(rows, [rows[0], row(true), rows[2]], T + 150_000);
  assert.equal((rows[1] as { betweenMs?: number }).betweenMs, 60_000);
  const off = stampSets(rows, rows.map((item, i) => (i === 1 ? { ...item, done: false } : item)), T + 160_000);
  assert.deepEqual(off[1], row());
  const again = stampSets(off, off.map((item, i) => (i === 1 ? { ...item, done: true } : item)), T + 170_000);
  assert.equal((again[1] as { betweenMs?: number }).betweenMs, 80_000);
});

test('a set with no known set before it has no time, and one that comes back keeps its own', () => {
  const old = stampSets([row(true), row()], [row(true), row(true)], T);
  assert.deepEqual(old[1], row(true, { doneAt: T }));
  const kept = row(true, { doneAt: T, betweenMs: 5000 });
  assert.equal(stampSets([row()], [row(), kept], T + 9000)[1], kept);
  assert.equal(lastDoneAt([row(true), kept, row(false, { doneAt: T + 99 })]), T);
});

test('every second of the workout goes to one exercise, also when going back', () => {
  const today = { startedAt: T + 300, lastEntryAt: 0 };
  let clock = charge(clockOf(today)!, 'a', T + 60_100);
  clock = charge(clock, 'b', T + 100_900);
  clock = charge(clock, 'a', T + 130_000);
  assert.deepEqual(clock.ms, { a: 60_000 + 30_000, b: 40_000 });
  assert.equal(Object.values(clock.ms).reduce((x, y) => x + y), between(today.startedAt, T + 130_000));
  assert.deepEqual(moveTime(clock, 'b', 'a').ms, { a: 130_000 });
  assert.deepEqual(moveTime(clock, 'b', 'c').ms, { a: 90_000, c: 40_000 });
});

test('a clock of an earlier workout is not used, and an old workout counts from its last set', () => {
  const stale = { start: T - 1, mark: T, ms: { a: 1 } };
  assert.deepEqual(clockOf({ startedAt: T, lastEntryAt: T - 50, exerciseClock: stale }), { start: T, mark: T, ms: {} });
  assert.deepEqual(clockOf({ startedAt: T, lastEntryAt: T + 500 }), { start: T, mark: T + 500, ms: {} });
  assert.equal(clockOf({ startedAt: 0, lastEntryAt: 0 }), null);
  const moved = shiftSets({ exercises: [{ sets: [row(true, { doneAt: T }), row()] }] }, -1000);
  assert.deepEqual(moved.exercises[0].sets, [row(true, { doneAt: T - 1000 }), row()]);
});

const workout = () => ({
  finishedAt: T + 3_600_500,
  startedAt: T,
  timeEdited: undefined as boolean | undefined,
  exercises: [
    { id: 'a', name: 'A', tookMs: 754_000 as number | undefined, sets: [row(true), row(true, { betweenMs: 135_000 }), row()] },
    { id: 'b', name: 'B', tookMs: undefined as number | undefined, sets: [row(true)] },
    { id: 'c', name: 'C', tookMs: undefined as number | undefined, sets: [row()] },
  ],
});

test('only what can have a time gets boxes', () => {
  const draft = timesDraft(workout(), 60);
  assert.deepEqual(draft.total, { big: '1', small: '00' });
  assert.deepEqual(draft.exercises.map((item) => [item.at, item.took, item.sets]), [
    [0, { big: '12', small: '34' }, [{ set: 1, between: { big: '2', small: '15' } }]],
    [1, { big: '', small: '' }, []],
  ]);
  assert.deepEqual(timesDraft(workout(), undefined).total, { big: '', small: '' });
});

test('one time changes and the others stay', () => {
  const w = workout();
  const first = timesDraft(w, 60);
  assert.deepEqual(withTimes(w, first, first), { workout: w });
  const total = withTimes(w, first, { ...first, total: { big: '2', small: '15' } });
  assert.ok('workout' in total);
  assert.equal(total.workout.finishedAt - total.workout.startedAt, 135 * 60_000);
  assert.equal(total.workout.timeEdited, true);
  assert.equal(total.workout.exercises, w.exercises);
  const set = withTimes(w, first, { ...first, exercises: first.exercises.map((item, i) => (i ? item : { ...item, sets: [{ set: 1, between: { big: '', small: '' } }] })) });
  assert.ok('workout' in set);
  assert.deepEqual(set.workout.exercises[0].sets[1], row(true));
  assert.equal(set.workout.exercises[0].tookMs, 754_000);
  assert.equal(set.workout.startedAt, T);
  const typed = withTimes(w, first, { ...first, exercises: first.exercises.map((item, i) => (i === 1 ? { ...item, took: { big: '', small: '45' } } : item)) });
  assert.ok('workout' in typed);
  assert.equal(typed.workout.exercises[1].tookMs, 45_000);
});

test('times that cannot be', () => {
  const w = workout();
  const first = timesDraft(w, 60);
  const total = (big: string, small: string) => withTimes(w, first, { ...first, total: { big, small } });
  for (const [big, small] of [['', ''], ['0', '0'], ['1', '60'], ['24', '01'], ['-1', '0'], ['1.5', '']]) assert.ok('problem' in total(big, small), `${big}:${small}`);
  assert.ok('workout' in total('24', '00'));
  const took = (big: string, small: string) => withTimes(w, first, { ...first, exercises: first.exercises.map((item, i) => (i ? item : { ...item, took: { big, small } })) });
  for (const [big, small] of [['0', '0'], ['99', '99'], ['1441', '0']]) assert.deepEqual('problem' in took(big, small) && (took(big, small) as { problem: { at?: number } }).problem.at, 0);
});
