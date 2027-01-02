/** Unit checks of which workouts the numbers add up (GYM-488, GYM-489). No browser, no server. */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { StatsWorkout } from './data';
import { countedWorkouts } from './in-range';

const workout = (key: string, daysAgo: number): StatsWorkout => ({ key, name: key, groups: [], daysAgo, minutes: 10, exercises: [] });
const evening = workout('evening', 0);
const all = [evening, workout('morning', 0), workout('yesterday', 1), workout('last week', 8)];
const keys = (days: number, only: boolean, shown = evening) => countedWorkouts(all, shown, days, only).map((item) => item.key).sort();

test('right after Finish only the workout just finished counts', () => {
  assert.deepEqual(keys(1, true), ['evening']);
});

test('otherwise every workout in the range counts', () => {
  assert.deepEqual(keys(1, false), ['evening', 'morning']);
  assert.deepEqual(keys(7, false), ['evening', 'morning', 'yesterday']);
});

test('a workout moved to an earlier day right after Finish still counts alone', () => {
  assert.deepEqual(keys(1, true, all[2]), ['yesterday']);
});
