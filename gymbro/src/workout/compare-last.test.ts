/// <reference types="node" />
/**
 * Node unit test for GYM-226: "compared with last time" (workout/compare-last.ts) and the records a set beats worked
 * out on the device (records-text.ts recordsFromEarlier, the test build's stand-in for set_records). Run 10 times
 * with scripts/check-compare-last.py.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  cellText,
  checkedNumbers,
  compare,
  covers,
  deviceRows,
  lastTimeSets,
  prevFor,
  toUnit,
  workoutLine,
  type CompareRow,
  type DeviceSet,
} from './compare-last';
import { biggestFirst, recordLine, recordsFromEarlier } from './records-text';

const s = (weight: number, reps: number, done = true): DeviceSet => ({ weight, reps, done });
const row = (setNumber: number, weight: number, reps: number, prev: [number, number] | null, unit: 'lb' | 'kg' = 'lb', prevUnit: 'lb' | 'kg' = unit, last: string | null = 's0'): CompareRow => ({
  exerciseId: 'bench',
  setNumber,
  weight,
  unit,
  reps,
  lastSessionId: prev ? 's0' : last,
  prev: prev ? { sessionId: 's0', weight: prev[0], unit: prevUnit, reps: prev[1] } : null,
});

// ---- records (set_records on the device) ---------------------------------------------------------------------------

test('a set that beats best ever shows "New record for you" first', () => {
  const earlier = [
    { weight: 155, reps: 8, daysAgo: 1 },
    { weight: 160, reps: 6, daysAgo: 200 },
  ];
  const records = biggestFirst(recordsFromEarlier({ weight: 165, reps: 8 }, earlier, 'lb'));
  assert.equal(records[0].scope, 'best_ever');
  assert.equal(records[0].kind, 'heaviest');
  assert.equal(recordLine(records[0]), 'New record for you: heaviest weight, 165 lb (was 160 lb).');
  assert.ok(records.some((r) => r.scope === '90_days'));
});

test('a set that beats only the 90 day best shows "New 90 day record"', () => {
  const earlier = [
    { weight: 155, reps: 8, daysAgo: 3 },
    { weight: 185, reps: 8, daysAgo: 120 },
  ];
  const records = biggestFirst(recordsFromEarlier({ weight: 160, reps: 6 }, earlier, 'lb'));
  assert.ok(records.length > 0);
  assert.ok(records.every((r) => r.scope === '90_days'));
  assert.equal(recordLine(records[0]), 'New 90 day record: heaviest weight, 160 lb (was 155 lb).');
});

test('a tie, a first time and a bodyweight set show no record', () => {
  assert.deepEqual(recordsFromEarlier({ weight: 155, reps: 8 }, [{ weight: 155, reps: 8, daysAgo: 1 }], 'lb'), []);
  assert.deepEqual(recordsFromEarlier({ weight: 155, reps: 8 }, [], 'lb'), []);
  assert.deepEqual(recordsFromEarlier({ weight: 0, reps: 20 }, [{ weight: 0, reps: 10, daysAgo: 1 }], 'lb'), []);
});

test('records keep the person\'s unit (kg)', () => {
  const records = recordsFromEarlier({ weight: 72.5, reps: 8 }, [{ weight: 70, reps: 8, daysAgo: 2 }], 'kg');
  assert.equal(recordLine(biggestFirst(records)[0]), 'New record for you: heaviest weight, 72.5 kg (was 70 kg).');
  const volume = records.find((r) => r.kind === 'most_volume' && r.scope === 'best_ever');
  assert.equal(volume?.value, 580);
});

// ---- compared with last time ---------------------------------------------------------------------------------------

test('heavier, lighter and equal workouts, set for set (lb)', () => {
  const heavier = [row(1, 165, 8, [155, 8]), row(2, 165, 8, [155, 8])];
  assert.deepEqual(compare(heavier, 'bench', 'lb'), { kind: 'change', by: 'weight', change: 160 });
  assert.equal(workoutLine(compare(heavier, 'bench', 'lb'), 'lb'), 'Compared with last time: 160 lb more weight moved, set for set.');
  assert.equal(cellText(compare(heavier, 'bench', 'lb'), 'lb'), '+160 lb vs last time');

  const lighter = [row(1, 145, 8, [155, 8])];
  assert.equal(workoutLine(compare(lighter, 'bench', 'lb'), 'lb'), 'Compared with last time: 80 lb less weight moved, set for set.');
  assert.equal(cellText(compare(lighter, 'bench', 'lb'), 'lb'), '-80 lb vs last time');

  const equal = [row(1, 155, 8, [155, 8])];
  assert.equal(workoutLine(compare(equal, 'bench', 'lb'), 'lb'), 'Compared with last time: the same weight moved, set for set.');
  assert.equal(cellText(compare(equal, 'bench', 'lb'), 'lb'), 'Same as last time');
});

test('kg users, and a set logged in the other unit, are converted only for showing', () => {
  const kg = [row(1, 72.5, 8, [70, 8], 'kg')];
  assert.equal(workoutLine(compare(kg, 'bench', 'kg'), 'kg'), 'Compared with last time: 20 kg more weight moved, set for set.');
  const mixed = [row(1, 70, 8, [155, 8], 'kg', 'lb')];
  // 70 kg is 154.3 lb: 154.3 x 8 = 1234.4 against 155 x 8 = 1240, so 5.6 lb less.
  assert.equal(cellText(compare(mixed, 'bench', 'lb'), 'lb'), '-5.6 lb vs last time');
  assert.equal(toUnit(70, 'kg', 'lb'), 154.3);
  assert.equal(toUnit(155, 'lb', 'kg'), 70.3);
});

test('bodyweight compares reps', () => {
  const rows = [row(1, 0, 15, [0, 12]), row(2, 0, 12, [0, 12])];
  assert.equal(workoutLine(compare(rows, 'bench', 'lb'), 'lb'), 'Compared with last time: 3 reps more, set for set.');
  assert.equal(cellText(compare(rows, 'bench', 'lb'), 'lb'), '+3 reps vs last time');
  assert.equal(workoutLine(compare([row(1, 0, 11, [0, 12])], 'bench', 'lb'), 'lb'), 'Compared with last time: 1 rep less, set for set.');
});

test('the first time doing an exercise shows no comparison', () => {
  const first = [row(1, 135, 8, null, 'lb', 'lb', null)];
  assert.deepEqual(compare(first, 'bench', 'lb'), { kind: 'first' });
  assert.equal(workoutLine(compare(first, 'bench', 'lb'), 'lb'), null);
  assert.equal(cellText(compare(first, 'bench', 'lb'), 'lb'), 'First time');
  assert.equal(compare([], 'bench', 'lb'), null);
  assert.equal(workoutLine(null, 'lb'), null);
  // Done before, but today's set 5 had no set 5 last time.
  const past = [row(5, 135, 8, null, 'lb', 'lb', 's0')];
  assert.deepEqual(compare(past, 'bench', 'lb'), { kind: 'no-match' });
  assert.equal(cellText(compare(past, 'bench', 'lb'), 'lb'), 'More sets than last time');
});

test('only sets done both times count; sets past last time are left out', () => {
  const rows = [row(1, 160, 8, [155, 8]), row(2, 160, 8, [155, 8]), row(3, 160, 8, null)];
  assert.deepEqual(compare(rows, 'bench', 'lb'), { kind: 'change', by: 'weight', change: 80 });
});

test('device rows match what compare_with_last gives: checked sets only, numbered by row', () => {
  const now = [s(160, 8), s(160, 8, false), s(165, 6)];
  const before = [s(155, 8), s(155, 8), s(155, 8, false)];
  const rows = deviceRows('bench', now, before, 'lb');
  assert.deepEqual(
    rows.map((r) => [r.setNumber, r.weight, r.reps, r.prev && r.prev.weight]),
    [
      [1, 160, 8, 155],
      [3, 165, 6, null],
    ]
  );
  assert.deepEqual(checkedNumbers(now), [1, 3]);
  assert.deepEqual(compare(deviceRows('bench', now, undefined, 'lb'), 'bench', 'lb'), { kind: 'first' });
  assert.deepEqual(deviceRows('bench', [s(100, 5, false)], before, 'lb'), []);
});

test('offline or still sending: the server rows are used only when they hold every checked set', () => {
  const server = [row(1, 160, 8, [155, 8])];
  assert.equal(covers(server, 'bench', [1]), true);
  // A second set checked with no signal: the server does not have it yet, so the device copy shows.
  assert.equal(covers(server, 'bench', [1, 2]), false);
  // A set unchecked since the server answered.
  assert.equal(covers([...server, row(2, 160, 8, [155, 8])], 'bench', [1]), false);
  assert.equal(covers([], 'bench', [1]), false);
  assert.equal(covers(server, 'bench', []), false);
  assert.equal(covers(server, 'fly', [1]), false);
});

test('Stats last time column: the server set, none, or not in the rows', () => {
  const rows = [row(1, 160, 8, [70, 8], 'lb', 'kg'), row(2, 160, 8, null)];
  assert.deepEqual(prevFor(rows, 'bench', 1, 'lb'), { weight: 154.3, reps: 8 });
  assert.equal(prevFor(rows, 'bench', 2, 'lb'), null);
  assert.equal(prevFor(rows, 'bench', 3, 'lb'), undefined);
});

test('last time for the workout in progress is the newest workout with a checked set of it', () => {
  const workouts = [
    { daysAgo: 3, exercises: [{ id: 'bench', sets: [s(150, 8)] }] },
    { daysAgo: 0, finishedAt: 100, exercises: [{ id: 'bench', sets: [s(160, 8)] }] },
    { daysAgo: 0, finishedAt: 200, exercises: [{ id: 'bench', sets: [s(165, 8, false)] }] },
    { daysAgo: 1, exercises: [{ id: 'fly', sets: [s(30, 12)] }] },
  ];
  assert.equal(lastTimeSets(workouts, 'bench')?.[0].weight, 160);
  assert.equal(lastTimeSets(workouts, 'fly')?.[0].weight, 30);
  assert.equal(lastTimeSets(workouts, 'squat'), undefined);
});
