/// <reference types="node" />
/**
 * Node unit test for faster logging (GYM-916, #916): last time's numbers set by set, the sets an exercise starts
 * with, the suggested weight for each set, and the one-tap tick's label. Run with scripts/check-last-sets.py
 * (10 runs, per GYM-100).
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { startingSets, type TodayWorkout } from '../state/today-workout';
import { inUnits, lastForSet, lastLine, lastRowsOf, perSetIn, tickLabel, type LastTime } from './last-sets';
import { addOne, stepReps, stepWeight, upNextIndex } from './sets';
import { suggestedSets } from './suggested';

const workout: TodayWorkout = {
  name: '',
  sets: {},
  currentExercise: '',
  startedAt: 0,
  standardSets: 4,
  standardReps: 10,
  useLastTime: true,
  useStandard: true,
  units: 'lb',
  finished: [],
};

// Last time on the bench, set by set (a pyramid up): set 1 is not set 3.
const pyramid: LastTime = {
  sets: 4,
  reps: 6,
  weight: 155,
  perSet: [
    { weight: 135, reps: 10 },
    { weight: 145, reps: 8 },
    { weight: 155, reps: 6 },
    { weight: 155, reps: 6 },
  ],
};

test('set 3 opens at last time\'s set 3, not set 1', () => {
  const rows = startingSets(pyramid, workout);
  assert.deepEqual(
    rows.map((row) => [row.weight, row.reps, row.done]),
    [
      [135, 10, false],
      [145, 8, false],
      [155, 6, false],
      [155, 6, false],
    ]
  );
  assert.notDeepEqual([rows[2].weight, rows[2].reps], [rows[0].weight, rows[0].reps]);
  assert.deepEqual(lastForSet(pyramid, 2), { weight: 155, reps: 6 });
  assert.equal(lastLine(pyramid, 2, 'lb'), 'Last time: 155 lb × 6');
  assert.equal(lastLine(pyramid, 0, 'lb'), 'Last time: 135 lb × 10');
});

test('with "Use what I did last time" off, the standard sets start at weight 0 as before', () => {
  const rows = startingSets(pyramid, { ...workout, useLastTime: false });
  assert.deepEqual(
    rows.map((row) => [row.weight, row.reps]),
    [
      [0, 10],
      [0, 10],
      [0, 10],
      [0, 10],
    ]
  );
});

test('history without per-set numbers keeps one weight and reps for every set (unchanged)', () => {
  const summary: LastTime = { sets: 3.5, reps: 8, weight: 155 };
  assert.deepEqual(startingSets(summary, workout), [
    { weight: 155, reps: 8, done: false },
    { weight: 155, reps: 8, done: false },
    { weight: 155, reps: 8, done: false },
    { weight: 155, reps: 8, done: false, half: true },
  ]);
  assert.equal(lastRowsOf(summary).length, 4);
  assert.equal(lastLine(summary, 2, 'lb'), 'Last time: 155 lb × 8');
  assert.equal(lastLine(undefined, 0, 'lb'), 'Not done before');
  assert.deepEqual(lastRowsOf(undefined), []);
});

test('a half set last time stays the last row; a set past last time says so', () => {
  const half: LastTime = { sets: 2.5, reps: 8, weight: 70, perSet: [{ weight: 60, reps: 10 }, { weight: 70, reps: 8 }, { weight: 70, reps: 6, half: true }] };
  const rows = startingSets(half, { ...workout, units: 'kg' });
  assert.deepEqual(rows[2], { weight: 70, reps: 6, done: false, half: true });
  assert.equal(rows.filter((row) => row.half).length, 1);
  assert.equal(lastLine(pyramid, 4, 'lb'), 'Last time: no set 5');
  assert.equal(lastForSet(pyramid, 4), undefined);
});

test('the server\'s typed sets come in the person\'s unit, on the plates when the unit differs', () => {
  const typed = perSetIn(
    [
      { weight: 60, unit: 'kg', reps: 10 },
      { weight: 135, unit: 'lb', reps: 8 },
      { weight: 0, unit: 'lb', reps: 15, half: true },
    ],
    'lb'
  );
  assert.deepEqual(typed, [
    { weight: 130, reps: 10 },
    { weight: 135, reps: 8 },
    { weight: 0, reps: 15, half: true },
  ]);
  assert.deepEqual(perSetIn([{ weight: 135, unit: 'lb', reps: 8, half: true }, { weight: 140, unit: 'lb', reps: 6 }], 'kg'), [
    { weight: 60, reps: 8 },
    { weight: 62.5, reps: 6 },
  ]);
  assert.equal(perSetIn(undefined, 'lb'), undefined);
  assert.equal(perSetIn([], 'lb'), undefined);
  assert.equal(inUnits(61.2, 'kg', 'kg'), 61.2);
  assert.equal(inUnits(100, 'kg', 'lb'), 220);
  assert.equal(lastLine({ sets: 1, reps: 15, weight: 0, perSet: [{ weight: 0, reps: 15 }] }, 0, 'lb'), 'Last time: bodyweight × 15');
});

test('each set suggests that same set\'s last weight; a set past last time takes the last set', () => {
  const plan = startingSets(pyramid, workout);
  const suggested = suggestedSets(plan, 5, pyramid);
  assert.deepEqual(
    suggested.map((s) => [s.weight, s.reps]),
    [
      [135, 10],
      [145, 8],
      [155, 6],
      [155, 6],
      [155, 6],
    ]
  );
  // Without per-set numbers, every set suggests the one weight (GYM-282, unchanged).
  assert.deepEqual(
    suggestedSets([{ reps: 10 }, { reps: 8 }], 2, { weight: 135 }).map((s) => s.weight),
    [135, 135]
  );
  assert.deepEqual(
    suggestedSets([{ reps: 10 }], 1, undefined).map((s) => s.weight),
    [null]
  );
});

test('an unchanged set is one tap: the tick logs the numbers shown, and up next moves on', () => {
  // The tick checks off its own row as it stands (the card's checkOff); nothing else changes.
  const rows = startingSets(pyramid, workout);
  const ticked = rows.map((row, i) => (i === 0 ? { ...row, done: true } : row));
  assert.deepEqual(ticked[0], { weight: 135, reps: 10, done: true });
  assert.deepEqual(ticked.slice(1), rows.slice(1));
  assert.equal(upNextIndex(ticked), 1);
  // Plus and minus on the row change only that row's number, by the usual steps.
  assert.equal(stepWeight(rows[2].weight, 'lb', 1), 160);
  assert.equal(stepWeight(rows[2].weight, 'lb', -1), 150);
  assert.equal(stepReps(rows[2].reps, -1), 5);
  assert.equal(stepWeight(60, 'kg', 1), 62.5);
  // A set added after last time's sets starts like the last one (GYM-91, unchanged).
  const more = addOne(rows);
  assert.ok(more);
  assert.deepEqual(more.rows[4], { weight: 155, reps: 6, done: false });
  assert.equal(tickLabel('Set 2', 145, 8, 'lb'), 'Log set 2 at 145 lb × 8');
  assert.equal(tickLabel('Set 3, half set', 0, 12, 'lb'), 'Log set 3, half set at bodyweight × 12');
  assert.equal(tickLabel('Set 1', 61.25, 8.5, 'kg'), 'Log set 1 at 61.3 kg × 8.5');
});
