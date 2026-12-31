/// <reference types="node" />
/**
 * Node unit test for the reps per set of every goal and style (GYM-09.2), against workout-settings/options.ts and the
 * starting sets of a new exercise in state/today-workout.ts. Run with scripts/check-reps-per-set.py.
 *
 * Source of truth: docs/decisions.md, 2026-12-05 (GYM-180, GYM-183, GYM-195). Six set styles, the four day-type styles
 * (Push-pull-legs, Upper/lower, Full body, Bro split) and the weekly focus are gone, the starting style is Straight
 * sets at 4 sets of 10, and each style writes its own numbers into the standard. The goal sets the rest, not the reps.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { getTodayWorkout, setsFor, setTodayWorkout, startingSets, type TodayWorkout } from '../state/today-workout';

import { defaultGoal, defaultStyle, goalFor, goalFromInline, goals, standardFor, styleFor, styles, type GoalKey, type StyleKey } from './options';

/** The numbers Ryan gave for each set style (decisions.md 2026-12-05, GYM-180). */
const expected: Record<StyleKey, number[]> = {
  straight: [10, 10, 10, 10],
  pyramid: [10, 8, 6, 4, 2],
  'reverse-pyramid': [2, 4, 6, 8, 10],
  'five-by-five': [5, 5, 5, 5, 5],
  drop: [10, 10, 10],
  super: [10, 10, 10],
};

/** A brand new exercise (no last time) on a fresh day, with a style's standard filled in. */
function workoutFor(style: StyleKey, change: Partial<TodayWorkout> = {}): TodayWorkout {
  return {
    name: '',
    sets: {},
    currentExercise: '',
    startedAt: 0,
    lastEntryAt: 0,
    useLastTime: true,
    useStandard: true,
    units: 'lb',
    finished: [],
    justFinished: 0,
    ...standardFor(style),
    ...change,
  };
}

test('there are exactly six set styles, in the screen order, and no day-type style is left', () => {
  assert.deepEqual(
    styles.map((style) => style.key),
    ['straight', 'pyramid', 'reverse-pyramid', 'five-by-five', 'drop', 'super']
  );
  assert.deepEqual(
    styles.map((style) => style.label),
    ['Straight sets', 'Pyramid 10-8-6-4-2', 'Reverse pyramid', '5x5', 'Drop sets', 'Supersets']
  );
  for (const gone of ['push-pull-legs', 'ppl', 'upper-lower', 'full-body', 'bro-split', 'bro']) {
    assert.equal(styles.some((style) => style.key === gone), false, `${gone} is still a style`);
  }
  for (const gone of [/push.?pull/i, /upper.?lower/i, /full body/i, /bro split/i, /focus/i]) {
    assert.equal(styles.some((style) => gone.test(style.label) || gone.test(style.numbers)), false, `${gone} is still on a style`);
  }
});

test('every style puts its own reps on each set, exactly as Ryan gave them', () => {
  for (const style of styles) {
    assert.deepEqual(style.repsPerSet, expected[style.key], style.label);
    const standard = standardFor(style.key);
    assert.equal(standard.standardSets, expected[style.key].length, `${style.label} sets`);
    assert.equal(standard.standardReps, expected[style.key][0], `${style.label} standard reps`);
  }
});

test('pyramid and reverse pyramid pass a rep target for every set; the even styles pass none', () => {
  assert.deepEqual(standardFor('pyramid').standardRepsPerSet, [10, 8, 6, 4, 2]);
  assert.deepEqual(standardFor('reverse-pyramid').standardRepsPerSet, [2, 4, 6, 8, 10]);
  for (const key of ['straight', 'five-by-five', 'drop', 'super'] as StyleKey[]) {
    const standard = standardFor(key);
    assert.ok('standardRepsPerSet' in standard, `${key} must clear an old pyramid with an explicit undefined`);
    assert.equal(standard.standardRepsPerSet, undefined, key);
  }
});

test('the plain words under the chips say the same numbers as the reps per set', () => {
  for (const style of styles) {
    const reps = style.repsPerSet;
    const even = reps.every((r) => r === reps[0]);
    const words = even ? `${reps.length} sets of ${reps[0]}` : `${reps.length} sets of ${reps.join(', ')}`;
    assert.ok(style.numbers.startsWith(words), `${style.label}: "${style.numbers}" should start with "${words}"`);
  }
  assert.match(styleFor('drop').numbers, /last set the drop set/);
  assert.match(styleFor('super').numbers, /paired two by two/);
});

test('the starting style is Straight sets, 4 sets of 10, with no per-set reps', () => {
  assert.equal(defaultStyle, 'straight');
  assert.deepEqual(standardFor(defaultStyle), { standardSets: 4, standardReps: 10, standardRepsPerSet: undefined });
});

test('standardFor hands out a copy: changing it never changes the style', () => {
  const standard = standardFor('pyramid');
  standard.standardRepsPerSet?.reverse();
  assert.deepEqual(styleFor('pyramid').repsPerSet, [10, 8, 6, 4, 2]);
  assert.deepEqual(standardFor('pyramid').standardRepsPerSet, [10, 8, 6, 4, 2]);
});

test('an unknown style key falls back to Straight sets and an unknown goal to Muscle size', () => {
  assert.equal(styleFor('push-pull-legs' as StyleKey).key, 'straight');
  assert.deepEqual(standardFor('bro-split' as StyleKey), standardFor('straight'));
  assert.equal(goalFor('weekly-focus' as GoalKey).key, 'muscle-size');
});

test('five goals, Muscle size picked at the start, each with its standard rest', () => {
  assert.deepEqual(
    goals.map((goal) => [goal.key, goal.rest]),
    [
      ['strength', '2 to 5 minutes'],
      ['endurance', '30 to 60 seconds'],
      ['hiit', '15 to 30 seconds'],
      ['one-rep-max', '3 to 5 minutes'],
      ['muscle-size', '60 to 90 seconds'],
    ]
  );
  assert.equal(defaultGoal, 'muscle-size');
  for (const goal of goals) assert.equal(goalFromInline(` ${goal.inline.toUpperCase()} `), goal.key);
  assert.equal(goalFromInline('weekly focus'), undefined);
});

test('every goal with every style: a new exercise starts with the style reps on each set', () => {
  // The goal changes the rest only (decisions.md 2026-12-05 gives one set of numbers per style, for any goal).
  for (const goal of goals) {
    for (const style of styles) {
      const rows = startingSets(undefined, workoutFor(style.key));
      assert.deepEqual(
        rows.map((row) => row.reps),
        expected[style.key],
        `${goal.label} + ${style.label}`
      );
      assert.ok(rows.every((row) => row.weight === 0 && row.done === false && !row.half), `${goal.label} + ${style.label} rows start empty`);
    }
  }
});

test('"Use what I did last time" wins over the style for an exercise done before', () => {
  const last = { sets: 3, reps: 8, weight: 135 };
  for (const style of styles) {
    const rows = startingSets(last, workoutFor(style.key));
    assert.deepEqual(rows, [
      { weight: 135, reps: 8, done: false },
      { weight: 135, reps: 8, done: false },
      { weight: 135, reps: 8, done: false },
    ], style.label);
  }
  // With the switch off the style's reps are used even when there is a last time.
  const rows = startingSets(last, workoutFor('pyramid', { useLastTime: false }));
  assert.deepEqual(rows.map((row) => row.reps), [10, 8, 6, 4, 2]);
});

test('a half set after a pyramid takes the next per-set target, and a missing target the standard reps', () => {
  const rows = startingSets(undefined, workoutFor('pyramid', { standardSets: 4.5 }));
  assert.deepEqual(rows.map((row) => [row.reps, row.half === true]), [[10, false], [8, false], [6, false], [4, false], [2, true]]);
  const shorter = startingSets(undefined, workoutFor('straight', { standardSets: 2.5 }));
  assert.deepEqual(shorter.map((row) => [row.reps, row.half === true]), [[10, false], [10, false], [10, true]]);
});

test('saving another style replaces the standard, and leaving a pyramid clears its per-set reps', () => {
  setTodayWorkout({ useLastTime: false });
  setTodayWorkout(standardFor('pyramid'));
  assert.deepEqual(setsFor('new-exercise').map((row) => row.reps), [10, 8, 6, 4, 2]);
  setTodayWorkout(standardFor('straight'));
  assert.equal(getTodayWorkout().standardRepsPerSet, undefined);
  assert.deepEqual(setsFor('new-exercise').map((row) => row.reps), [10, 10, 10, 10]);
  setTodayWorkout(standardFor('reverse-pyramid'));
  assert.deepEqual(setsFor('new-exercise').map((row) => row.reps), [2, 4, 6, 8, 10]);
  setTodayWorkout(standardFor('five-by-five'));
  assert.deepEqual(setsFor('new-exercise').map((row) => row.reps), [5, 5, 5, 5, 5]);
  setTodayWorkout(standardFor('drop'));
  assert.deepEqual(setsFor('new-exercise').map((row) => row.reps), [10, 10, 10]);
  setTodayWorkout(standardFor('super'));
  assert.deepEqual(setsFor('new-exercise').map((row) => row.reps), [10, 10, 10]);
});

test('sets already set for an exercise are kept when the style changes', () => {
  const mine = [{ weight: 100, reps: 12, done: true }];
  const workout = workoutFor('pyramid', { sets: { bench: mine } });
  assert.deepEqual(setsFor('bench', undefined, workout), mine);
});
