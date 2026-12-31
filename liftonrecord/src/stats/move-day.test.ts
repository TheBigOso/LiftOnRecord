/// <reference types="node" />
/**
 * Node unit test for stats/move-day.ts (GYM-461): a finished workout moved to another day.
 * Run with scripts/check-workout-dates.py, in more than one time zone.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { movedTo, newestFirst } from './move-day';

const at = (year: number, month: number, day: number, hour = 0, min = 0) => new Date(year, month - 1, day, hour, min).getTime();
const now = at(2026, 12, 31, 15);
const done = { name: 'Push day', startedAt: at(2026, 12, 31, 13), finishedAt: at(2026, 12, 31, 14, 10) };

test('it moves with its time of day, its length and everything else', () => {
  assert.deepEqual(movedTo(done, '2026-12-30', now), { name: 'Push day', startedAt: at(2026, 12, 30, 13), finishedAt: at(2026, 12, 30, 14, 10) });
});

test('across a month, a year, a leap day and a clock change it lands on the day tapped', () => {
  for (const [day, y, m, d] of [['2026-11-30', 2026, 11, 30], ['2025-12-31', 2025, 12, 31], ['2024-02-29', 2024, 2, 29], ['2026-03-08', 2026, 3, 8], ['2026-11-01', 2026, 11, 1]] as const) {
    const moved = movedTo(done, day, now);
    assert.equal(moved.finishedAt, at(y, m, d, 14, 10));
    assert.equal(moved.finishedAt - moved.startedAt!, done.finishedAt - done.startedAt);
  }
});

test('one left open overnight loses its start, so its length is not a day long', () => {
  const moved = movedTo({ ...done, startedAt: at(2026, 12, 30, 17) }, '2026-12-30', now);
  assert.equal(moved.finishedAt, at(2026, 12, 30, 14, 10));
  assert.equal('startedAt' in moved, false);
});

test('one past midnight keeps its start on the evening before', () => {
  const late = { startedAt: at(2026, 12, 30, 23, 30), finishedAt: at(2026, 12, 31, 0, 20) };
  assert.deepEqual(movedTo(late, '2026-12-29', now), { startedAt: at(2026, 12, 28, 23, 30), finishedAt: at(2026, 12, 29, 0, 20) });
});

test('never later than now', () => {
  const evening = { startedAt: at(2026, 12, 30, 19), finishedAt: at(2026, 12, 30, 20) };
  assert.deepEqual(movedTo(evening, '2026-12-31', now), { startedAt: at(2026, 12, 31, 14), finishedAt: now });
});

test('two workouts never get the same finish time, and stay on the day tapped', () => {
  const there = at(2026, 12, 30, 14, 10);
  assert.equal(movedTo(done, '2026-12-30', now, [there, there - 1]).finishedAt, there - 2);
  const last = at(2026, 12, 31) - 1;
  assert.equal(movedTo({ finishedAt: at(2026, 12, 30) - 1 }, '2026-12-30', now, [last]).finishedAt, last - 1);
  const first = at(2026, 12, 30);
  assert.equal(movedTo({ finishedAt: at(2026, 12, 31) }, '2026-12-30', now, [first, first + 1]).finishedAt, first + 2);
});

test('the list is newest first', () => {
  assert.deepEqual(newestFirst([{ finishedAt: 1 }, { finishedAt: 3 }, { finishedAt: 2 }]).map((item) => item.finishedAt), [3, 2, 1]);
});
