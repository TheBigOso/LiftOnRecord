/// <reference types="node" />
/** Node unit test for stats/lines.ts (GYM-359). Run with scripts/check-stats-server.py. */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { StatsWorkout } from './data';
import { inRange } from './in-range';
import { exerciseLines, lineColors, linesFrame, place, timesDone } from './lines';

const bench = { id: 'bench', name: 'Bench' };
const row = { id: 'row', name: 'Row' };
const pushUp = { id: 'push-up', name: 'Push-up' };
const set = (weight: number, reps: number, done = true) => ({ weight, reps, done });
const workout = (daysAgo: number, exercises: StatsWorkout['exercises'], key = `w${daysAgo}`): StatsWorkout => ({ key, name: key, groups: [], daysAgo, minutes: 10, exercises });

const all = [
  workout(0, [{ ...bench, sets: [set(110, 5), set(120, 7), set(200, 1, false)] }, { ...row, sets: [set(70, 5)] }]),
  workout(6, [{ ...bench, sets: [set(115, 5)] }]),
  workout(7, [{ ...bench, sets: [set(100, 5)] }]),
  workout(89, [{ ...bench, sets: [set(95, 5)] }]),
  workout(90, [{ ...bench, sets: [set(90, 5)] }]),
];
const weights = (days: number) => timesDone(inRange(all, 0, days), ['bench']).bench.map((point) => point.weight);

test('one point for each time in the range, oldest first, and nothing older', () => {
  assert.deepEqual(weights(1), [120]);
  assert.deepEqual(weights(7), [115, 120], '7 days ago is outside the last 7 days');
  assert.deepEqual(weights(90), [95, 100, 115, 120], '89 days ago is in, 90 days ago is out');
  assert.deepEqual(weights(1825), [90, 95, 100, 115, 120]);
});

test('ten times in 90 days are ten points', () => {
  const ten = Array.from({ length: 10 }, (_, index) => workout(index * 9, [{ ...bench, sets: [set(150 - index, 5)] }]));
  assert.equal(timesDone(inRange(ten, 0, 90), ['bench']).bench.length, 10);
});

test('a point is the heaviest checked set, then the most reps; sets not checked off do not count', () => {
  const times = timesDone([workout(0, [{ ...bench, sets: [set(100, 5), set(100, 8), set(300, 1, false)] }]), workout(1, [{ ...bench, sets: [set(100, 5, false)] }])], ['bench']);
  assert.deepEqual(times.bench, [{ key: 'w0', daysAgo: 0, weight: 100, reps: 8 }]);
});

test('one line per exercise in workout order, and its color does not depend on the range', () => {
  const one = exerciseLines([bench, row, pushUp], timesDone(inRange(all, 0, 1), ['bench', 'row', 'push-up']));
  const long = exerciseLines([bench, row, pushUp], timesDone(all, ['bench', 'row', 'push-up']));
  assert.deepEqual(one.map((line) => line.color), lineColors.slice(0, 3));
  assert.deepEqual(one.map((line) => line.color), long.map((line) => line.color));
  assert.equal(exerciseLines([bench, bench], {}).length, 1, 'listed twice, drawn once');
  const nine = exerciseLines(Array.from({ length: 9 }, (_, index) => ({ id: `${index}`, name: `${index}` })), {});
  assert.equal(nine[8].color, '#A6A6A6');
});

test('bodyweight has nothing to plot and says so; an exercise not done is not called bodyweight', () => {
  const lines = exerciseLines([pushUp, row], timesDone([workout(0, [{ ...pushUp, sets: [set(0, 15)] }])], ['push-up', 'row']));
  assert.deepEqual(lines.map((line) => [line.points.length, line.bodyweight]), [[0, true], [0, false]]);
  assert.equal(linesFrame(lines), null);
});

test('points spread from the oldest to the newest, and every one is inside the chart', () => {
  const lines = exerciseLines([bench, row], timesDone(inRange(all, 0, 90), ['bench', 'row']));
  const frame = linesFrame(lines)!;
  const spots = lines.flatMap((line) => place(line.points, frame));
  assert.equal(place(lines[0].points, frame)[0].x, 0);
  assert.equal(place(lines[0].points, frame).at(-1)!.x, 1);
  for (const spot of spots) assert.ok(spot.x >= 0 && spot.x <= 1 && spot.y > 0 && spot.y < 1, JSON.stringify(spot));
});

test('a single point sits in the middle, and two times on one day do not cover each other', () => {
  const single = exerciseLines([bench], { bench: [{ key: 'a', daysAgo: 3, weight: 50, reps: 5 }] });
  assert.deepEqual(place(single[0].points, linesFrame(single)!)[0].x, 0.5);
  const twice = exerciseLines([bench], { bench: [{ key: 'a', daysAgo: 0, weight: 50, reps: 5 }, { key: 'b', daysAgo: 0, weight: 55, reps: 5 }] });
  const [first, second] = place(twice[0].points, linesFrame(twice)!);
  assert.ok(first.x < second.x);
});
