import assert from 'node:assert/strict';
import { test } from 'node:test';

import { areTimes, isTimed, parseMinutes, stepMinutes, timedIds, timedRows, timeText } from './timed';

const set = (weight: number, reps: number, done = false): { weight: number; reps: number; done: boolean; minutes?: number } => ({ weight, reps, done });

test('swims and cardio go by time, floor swimming and jump rope do not', () => {
  assert.equal(timedIds.length, 58);
  for (const id of ['swimming-breaststroke', 'run-on-treadmill', 'rowing-machine']) assert.ok(isTimed(id), id);
  for (const id of ['swimming', 'swimming-all-fours', 'jump-rope', 'barbell-bench-press']) assert.ok(!isTimed(id), id);
});

test('unchecked sets become one time, and logged ones are never lost', () => {
  assert.deepEqual(timedRows(undefined), [{ weight: 0, reps: 0, minutes: 30, done: false }]);
  assert.deepEqual(timedRows([set(0, 10), set(0, 10)]), [{ weight: 0, reps: 0, minutes: 30, done: false }]);
  assert.equal(timedRows(undefined, [{ minutes: 20 }, { minutes: 25 }])[0].minutes, 45);
  const old = [set(0, 45, true)];
  assert.equal(timedRows(old), old);
  const time = [{ weight: 0, reps: 0, minutes: 12, done: false }];
  assert.equal(timedRows(time, [{ minutes: 40 }]), time);
  assert.ok(!areTimes([]));
  assert.ok(!areTimes([...time, set(0, 10)]));
});

test('plus and minus go to the next 5 minutes', () => {
  assert.deepEqual([30, 22, 1, 1440].map((n) => stepMinutes(n, 1)), [35, 25, 5, 1440]);
  assert.deepEqual([30, 22, 5, 1].map((n) => stepMinutes(n, -1)), [25, 20, 1, 1]);
});

test('typed minutes', () => {
  assert.deepEqual(parseMinutes('45'), { value: 45 });
  assert.deepEqual(parseMinutes('22.5'), { value: 22.5 });
  assert.equal(parseMinutes(''), null);
  for (const bad of ['0', '-5', '1441', '1.25', 'abc']) assert.ok('error' in parseMinutes(bad)!, bad);
});

test('times in words', () => {
  assert.deepEqual([45, 60, 90, 22.5, 90.5].map(timeText), ['45 min', '1 h', '1 h 30 min', '22.5 min', '1 h 30.5 min']);
});
