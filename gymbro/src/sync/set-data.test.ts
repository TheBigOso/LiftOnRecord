/// <reference types="node" />
/**
 * Node unit test for GYM-915 (better set data): up to 20 sets, warm-up sets, hold seconds and superset numbers as the
 * app sends them. Run with scripts/check-set-data.py (10 runs), which compiles it to plain JavaScript and runs it with
 * `node --test`. Relative imports only. Nothing here talks to a server.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { PlannedSet } from '../state/today-workout';
import { addOne, maxSets, numbersOnly, parseCount, parseReps, parseWeight, rowsForCount, setCount } from '../workout/sets';

import { MAX_SETS, cleanSeconds, logSet, summarizeSets } from './domain';
import { MAX_SAVED_SETS, cleanSavedSets, cleanSupersetGroup } from './domain-saved';
import { SHAPES, TABLES, forServer } from './rules';
import type { Row } from './types';

const row = (weight: number, reps: number): PlannedSet => ({ weight, reps, done: false });

test('up to 20 sets on the Workout screen: plus stops at 20, the count box takes 20 and refuses 21', () => {
  assert.equal(maxSets, 20);
  assert.equal(MAX_SETS, 20);
  assert.equal(MAX_SAVED_SETS, 20);
  let rows = [row(135, 8)];
  for (let i = 0; i < 30; i++) rows = addOne(rows)?.rows ?? rows;
  assert.equal(rows.length, 20, 'plus adds sets up to 20');
  assert.equal(addOne(rows), null, 'and no further');
  assert.deepEqual(parseCount('20'), { value: 20 });
  assert.deepEqual(parseCount('19.5'), { value: 19.5 });
  assert.deepEqual(parseCount('21'), { error: 'The most is 20 sets.' });
  assert.equal(setCount(rowsForCount([row(100, 5)], 19.5)), 19.5);
  // A half set at 19.5 still has room for one more full set before 20 would be passed: 20.5 is too many.
  assert.equal(addOne(rowsForCount([row(100, 5)], 19.5)), null);
});

test('hold seconds are whole numbers from 1 to 3600, else left empty', () => {
  assert.equal(cleanSeconds(45), 45);
  assert.equal(cleanSeconds(44.6), 45);
  assert.equal(cleanSeconds(3600), 3600);
  assert.equal(cleanSeconds(0), null);
  assert.equal(cleanSeconds(3601), null);
  assert.equal(cleanSeconds(Number.NaN), null);
  assert.equal(cleanSeconds(null), null);
  assert.equal(cleanSeconds(undefined), null);
});

test('superset numbers are 1 to 99, else no superset', () => {
  assert.equal(cleanSupersetGroup(1), 1);
  assert.equal(cleanSupersetGroup(99), 99);
  assert.equal(cleanSupersetGroup(0), null);
  assert.equal(cleanSupersetGroup(100), null);
  assert.equal(cleanSupersetGroup(1.5), null);
  assert.equal(cleanSupersetGroup(null), null);
  assert.equal(cleanSupersetGroup(undefined), null);
});

test('saved set rows carry warm_up only on warm-ups and seconds only when valid, so older rows look the same', () => {
  const sets = cleanSavedSets([
    { weight: 95, reps: 10, warmUp: true },
    { weight: 155, reps: 8, warmUp: false },
    { weight: 0, reps: 1, seconds: 45 },
    { weight: 0, reps: 1, seconds: 0 },
    { weight: 0, reps: 1, seconds: 59.6 },
  ]) as unknown as Row[];
  assert.deepEqual(sets[0], { weight: 95, reps: 10, half: false, drop_set: false, warm_up: true });
  assert.deepEqual(sets[1], { weight: 155, reps: 8, half: false, drop_set: false });
  assert.deepEqual(sets[2], { weight: 0, reps: 1, half: false, drop_set: false, seconds: 45 });
  assert.deepEqual(sets[3], { weight: 0, reps: 1, half: false, drop_set: false }, 'a hold of 0 seconds is left out');
  assert.deepEqual(sets[4], { weight: 0, reps: 1, half: false, drop_set: false, seconds: 60 });
  assert.equal(cleanSavedSets(Array.from({ length: 25 }, () => ({ weight: 10, reps: 5 })))?.length, 20);
});

test('the app may send warm_up, seconds and superset_group, and only when a row has them', () => {
  assert.ok(SHAPES[TABLES.setLogs].columns?.includes('warm_up'));
  assert.ok(SHAPES[TABLES.setLogs].columns?.includes('seconds'));
  assert.ok(SHAPES[TABLES.sessionExercises].columns?.includes('superset_group'));
  assert.ok(SHAPES[TABLES.savedWorkoutExercises].columns?.includes('superset_group'));
  const plain = forServer({ id: 'a', session_id: 's', exercise_id: 'barbell-bench-press', set_number: 1, weight: 135, unit: 'lb', reps: 8 } as Row, TABLES.setLogs);
  assert.equal('warm_up' in plain, false);
  assert.equal('seconds' in plain, false);
  const marked = forServer({ id: 'a', set_number: 20, warm_up: true, seconds: 30 } as Row, TABLES.setLogs);
  assert.equal(marked.warm_up, true);
  assert.equal(marked.seconds, 30);
  assert.equal(marked.set_number, 20);
});

test('logSet sends warm_up and seconds only when the screen gives them', async () => {
  const written: Row[] = [];
  const engine = { write: async (_table: string, r: Row) => (written.push(r), r) } as never;
  const base = { sessionId: 's1', exerciseId: 'plank', setNumber: 20, weight: 0, unit: 'lb' as const, reps: 1, doneAt: Date.parse('2026-12-12T10:00:00Z') };
  await logSet(engine, 'u1', base);
  await logSet(engine, 'u1', { ...base, warmUp: true, seconds: 90 });
  await logSet(engine, 'u1', { ...base, warmUp: false, seconds: 0 });
  assert.equal('warm_up' in written[0], false);
  assert.equal('seconds' in written[0], false);
  assert.equal(written[0].set_number, 20);
  assert.equal(written[1].warm_up, true);
  assert.equal(written[1].seconds, 90);
  assert.equal(written[2].warm_up, false);
  assert.equal(written[2].seconds, null, 'a hold of 0 is sent as empty');
});

test('Last time never shows a warm-up as the heaviest set, but still counts it as a set', () => {
  const summary = summarizeSets([
    { weight: 225, unit: 'lb', reps: 3, done: true, warm_up: true },
    { weight: 185, unit: 'lb', reps: 5, done: true },
    { weight: 185, unit: 'lb', reps: 6, done: true },
  ]);
  assert.equal(summary?.weight, 185);
  assert.equal(summary?.reps, 6);
  assert.equal(summary?.sets, 3);
  // Only warm-ups: the heaviest of them is shown rather than nothing.
  assert.equal(summarizeSets([{ weight: 95, unit: 'lb', reps: 10, done: true, warm_up: true }])?.weight, 95);
});

test('validation: letters and other non-numbers in a weight or reps say "Numbers only"; two decimals keep their own sentence', () => {
  assert.equal(numbersOnly, 'Numbers only');
  for (const typed of ['abc', '-5', '1e3', '12a', '5 5', '$']) {
    assert.deepEqual(parseWeight(typed, 'lb'), { error: 'Numbers only' }, `weight ${typed}`);
    assert.deepEqual(parseReps(typed), { error: 'Numbers only' }, `reps ${typed}`);
  }
  assert.deepEqual(parseWeight('60.123', 'lb'), { error: 'Weight can have one decimal digit.' });
  assert.deepEqual(parseReps('8.25'), { error: 'Reps can have one decimal digit.' });
  // The good ones are unchanged.
  assert.deepEqual(parseWeight('62,5', 'kg'), { value: 62.5 });
  assert.deepEqual(parseWeight('', 'lb'), null);
  assert.deepEqual(parseReps('8'), { value: 8 });
});
