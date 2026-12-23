/// <reference types="node" />
/**
 * Node unit test for the reps per set on Your workout (GYM-09.2): "Set today's exercises to my standard" with each set
 * style's numbers (toStandard and resize in numbers.ts), the summary line, and the limits the style numbers must fit.
 * Run with scripts/check-reps-per-set.py.
 *
 * Source of truth: docs/decisions.md, 2026-12-05 (GYM-180, GYM-183): six set styles, weights never change when the
 * standard is applied, and a new row takes the weight of the row before it.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { PlannedSet } from '../../state/today-workout';
import { standardFor, styles, type StyleKey } from '../../workout-settings/options';

import { checkSets, checkStandardReps, countOf, limits, resize, stepStandardReps, summary, toStandard } from './numbers';

const row = (weight: number, reps: number, extra: Partial<PlannedSet> = {}): PlannedSet => ({ weight, reps, done: false, ...extra });

/** Applies a style the way setTodayToStandard does: its sets, its reps and its per-set reps. */
function apply(rows: PlannedSet[], key: StyleKey): PlannedSet[] {
  const { standardSets, standardReps, standardRepsPerSet } = standardFor(key);
  return toStandard(rows, standardSets, standardReps, standardRepsPerSet);
}

test('each style sets the reps on every set of an exercise', () => {
  const start = [row(40, 12), row(45, 12), row(50, 12)];
  const want: Record<StyleKey, number[]> = {
    straight: [10, 10, 10, 10],
    pyramid: [10, 8, 6, 4, 2],
    'reverse-pyramid': [2, 4, 6, 8, 10],
    'five-by-five': [5, 5, 5, 5, 5],
    drop: [10, 10, 10],
    super: [10, 10, 10],
  };
  for (const style of styles) {
    const rows = apply(start, style.key);
    assert.deepEqual(rows.map((r) => r.reps), want[style.key], style.label);
    assert.equal(countOf(rows), want[style.key].length, `${style.label} count`);
  }
});

test('weights never change; a new set copies the weight of the set before it', () => {
  const rows = apply([row(40, 12), row(45, 12), row(50, 12), row(55, 12)], 'pyramid');
  assert.deepEqual(rows.map((r) => r.weight), [40, 45, 50, 55, 55]);
  const reverse = apply([row(135, 5)], 'reverse-pyramid');
  assert.deepEqual(reverse.map((r) => [r.weight, r.reps]), [[135, 2], [135, 4], [135, 6], [135, 8], [135, 10]]);
});

test('a style with fewer sets removes the extra sets from the end', () => {
  const rows = apply([row(20, 10), row(25, 10), row(30, 10), row(35, 10), row(40, 10)], 'drop');
  assert.deepEqual(rows.map((r) => [r.weight, r.reps]), [[20, 10], [25, 10], [30, 10]]);
});

test('a half set row is not kept when a whole-number style is applied', () => {
  const rows = apply([row(60, 8), row(60, 8), row(60, 8), row(60, 8), row(60, 8, { half: true })], 'five-by-five');
  assert.equal(rows.length, 5);
  assert.ok(rows.every((r) => !r.half && r.reps === 5 && r.weight === 60));
  assert.equal(countOf(rows), 5);
});

test('an exercise with no rows yet gets the style rows at weight 0', () => {
  const rows = apply([], 'pyramid');
  assert.deepEqual(rows, [row(0, 10), row(0, 8), row(0, 6), row(0, 4), row(0, 2)]);
});

test('the summary line reads the pyramid set by set', () => {
  const rows = apply([row(40, 10), row(45, 10), row(50, 10), row(55, 10), row(60, 10)], 'pyramid');
  assert.equal(summary(rows), '5 sets: 40 x 10, 45 x 8, 50 x 6, 55 x 4, 60 x 2');
  assert.equal(summary(apply([row(135, 5)], 'five-by-five')), '5 sets: 135 x 5, 135 x 5, 135 x 5, 135 x 5, 135 x 5');
});

test('every style fits the limits of the standard: 1 to 10 sets, 1 to 100 reps', () => {
  for (const style of styles) {
    const { standardSets, standardReps, standardRepsPerSet } = standardFor(style.key);
    assert.deepEqual(checkSets(standardSets, limits.maxStandardSets), { value: standardSets }, style.label);
    for (const reps of standardRepsPerSet ?? [standardReps]) {
      assert.deepEqual(checkStandardReps(reps), { value: reps }, `${style.label} ${reps} reps`);
    }
    assert.ok(standardSets <= limits.maxStandardSets && standardReps <= limits.maxStandardReps);
  }
});

test('standard reps by plus and minus stay whole and inside 1 to 100', () => {
  assert.equal(stepStandardReps(10, 1), 11);
  assert.equal(stepStandardReps(1, -1), 1);
  assert.equal(stepStandardReps(100, 1), 100);
  assert.deepEqual(checkStandardReps(8.5), { message: 'Standard reps are a whole number.' });
  assert.deepEqual(checkStandardReps(0), { message: 'The least is 1 standard rep.' });
  assert.deepEqual(checkStandardReps(101), { message: 'The most is 100 standard reps.' });
});

test('resize keeps a removed set to bring back with its numbers', () => {
  const start = [row(40, 10), row(45, 8), row(50, 6)];
  const fewer = resize(start, 2, []);
  assert.deepEqual(fewer.rows, [row(40, 10), row(45, 8)]);
  const back = resize(fewer.rows, 3, fewer.stash);
  assert.deepEqual(back.rows, start);
});
