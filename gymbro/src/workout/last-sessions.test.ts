/// <reference types="node" />
/**
 * Node unit test for workout/last-sessions.ts (GYM-913): the last 10 sessions on Your stats, newest first, two
 * workouts on one day both listed, the curve oldest first and in reps for bodyweight. Run with
 * scripts/check-year-calendar.py (10 runs in several time zones, GYM-100).
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { curveSummary, lastCount, lastSessions, sessionLabel, shortLabel } from './last-sessions';
import { sessionsFor, type PastWorkout } from './your-stats';

const today = '2026-12-12';

function workout(key: string, daysAgo: number, id: string, sets: [number, number][]): PastWorkout {
  return { key, daysAgo, exercises: [{ id, sets: sets.map(([weight, reps]) => ({ weight, reps, done: true })) }] };
}

test('the newest 10 sessions, newest first, whatever the range', () => {
  // Newest first, as the Stats page lists workouts: 14 sessions, 3 days apart.
  const workouts = Array.from({ length: 14 }, (_, index) => workout(`w${index}`, index * 3 + 1, 'bench', [[100 + (13 - index) * 5, 8]]));
  const last = lastSessions(sessionsFor(workouts, 'bench', []), 'lb', today);
  assert.equal(lastCount, 10);
  assert.equal(last.rows.length, 10);
  assert.equal(last.rows[0].key, 'w0');
  assert.equal(last.rows[9].key, 'w9');
  assert.equal(last.rows[0].label, 'Yesterday');
  assert.equal(last.rows[1].label, 'Tue, Dec 8');
  assert.equal(last.rows[0].line, '1 set · top 165 lb × 8');
  // The curve runs oldest to newest.
  assert.deepEqual(last.curve.map((row) => row.value), [120, 125, 130, 135, 140, 145, 150, 155, 160, 165]);
  assert.equal(last.bodyweight, false);
});

test('two workouts on one day are both listed', () => {
  const workouts = [workout('evening', 2, 'bench', [[135, 5]]), workout('morning', 2, 'bench', [[125, 8]])];
  const last = lastSessions(sessionsFor(workouts, 'bench', []), 'lb', today);
  assert.equal(last.rows.length, 2);
  assert.deepEqual(last.rows.map((row) => row.key), ['evening', 'morning']);
  assert.ok(last.rows.every((row) => row.label === 'Thu, Dec 10'));
});

test('the workout in progress is the newest session, with only its checked sets', () => {
  const workouts = [workout('w1', 4, 'bench', [[135, 8], [135, 8]])];
  const rows = [
    { weight: 145, reps: 6, done: true },
    { weight: 155, reps: 3, done: false },
  ];
  const last = lastSessions(sessionsFor(workouts, 'bench', rows), 'kg', today);
  assert.equal(last.rows[0].label, 'Today, in progress');
  assert.equal(last.rows[0].inProgress, true);
  assert.equal(last.rows[0].line, '1 set · top 145 kg × 6');
  assert.equal(last.rows[1].line, '2 sets · top 135 kg × 8');
  assert.equal(last.curve[last.curve.length - 1].short, 'Today');
});

test('bodyweight exercises: the curve is reps', () => {
  const workouts = [workout('a', 1, 'pull-up', [[0, 10], [0, 8]]), workout('b', 5, 'pull-up', [[0, 7]])];
  const last = lastSessions(sessionsFor(workouts, 'pull-up', []), 'lb', today);
  assert.equal(last.bodyweight, true);
  assert.deepEqual(last.curve.map((row) => row.value), [7, 10]);
  assert.equal(last.rows[0].line, '2 sets · top 10 reps, bodyweight');
  assert.equal(curveSummary(last, 'lb'), 'Reps in the top set, last 2 sessions: Dec 7 7 reps; Dec 11 10 reps');
});

test('a mix of weighted and bodyweight sessions charts weight', () => {
  const workouts = [workout('a', 1, 'dip', [[20, 8]]), workout('b', 3, 'dip', [[0, 12]])];
  const last = lastSessions(sessionsFor(workouts, 'dip', []), 'lb', today);
  assert.equal(last.bodyweight, false);
  assert.deepEqual(last.curve.map((row) => row.value), [0, 20]);
  assert.equal(curveSummary(last, 'lb'), 'Top weight, last 2 sessions: Dec 9 0 lb; Dec 11 20 lb');
});

test('no sessions: nothing listed', () => {
  const last = lastSessions([], 'lb', today);
  assert.deepEqual(last, { rows: [], curve: [], bodyweight: false });
  assert.equal(curveSummary(last, 'lb'), 'No sessions yet');
});

test('day labels, with the year when it is not this year', () => {
  assert.equal(sessionLabel(0, today), 'Today');
  assert.equal(sessionLabel(0, today, true), 'Today, in progress');
  assert.equal(sessionLabel(1, today), 'Yesterday');
  assert.equal(sessionLabel(3, today), 'Wed, Dec 9');
  assert.equal(sessionLabel(14, '2027-01-03'), 'Sun, Dec 20, 2026');
  assert.equal(shortLabel(0, today), 'Today');
  assert.equal(shortLabel(31, today), 'Nov 11');
});
