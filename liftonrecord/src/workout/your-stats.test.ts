/// <reference types="node" />
/**
 * Node unit test for workout/your-stats.ts (GYM-61, GYM-84.2, GYM-65.5): the Exercise page's Your stats for one
 * exercise and one stop of the time slider, including the workout in progress. Run with scripts/check-stats-server.py.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { barsFor, comparisonLine, epley, partFor, partOf, rangeStats, sessionsFor, topSet, type LoggedSet, type PastWorkout } from './your-stats';

const NOW = new Date(2026, 11, 11, 18, 0); // Friday Dec 11 2026, evening
const row = (weight: number, reps: number, done = true): LoggedSet => ({ weight, reps, done });
const workout = (daysAgo: number, id: string, sets: LoggedSet[], key = `w-${daysAgo}`): PastWorkout => ({ key, daysAgo, exercises: [{ id, sets }] });
const BENCH = 'barbell-bench-press';

/** The Stats page's list: newest first. */
const history: PastWorkout[] = [
  workout(1, BENCH, [row(155, 8), row(155, 8), row(150, 10)]),
  workout(3, 'barbell-deadlift', [row(245, 5)]),
  workout(5, BENCH, [row(150, 8), row(150, 7)]),
  workout(40, BENCH, [row(140, 8)]),
  workout(200, BENCH, [row(130, 10)]),
  workout(500, BENCH, [row(115, 10)]),
];

test('the top set is the heaviest, and of equal weights the one with more reps', () => {
  assert.deepEqual(topSet([row(155, 8), row(165, 6), row(160, 10), row(165, 7)]), row(165, 7));
  assert.equal(topSet([]), null);
});

test('sessions: oldest first, only this exercise, only checked sets, the workout in progress last', () => {
  const sessions = sessionsFor(history, BENCH, [row(160, 8), row(165, 6, false)]);
  assert.deepEqual(sessions.map((s) => s.daysAgo), [500, 200, 40, 5, 1, 0]);
  assert.equal(sessions[5].inProgress, true);
  assert.deepEqual(sessions[5].sets, [{ weight: 160, reps: 8 }]);
  assert.equal(sessionsFor(history, BENCH, [row(160, 8, false)]).length, 5);
});

test('each range has its part size', () => {
  assert.deepEqual(
    [1, 7, 30, 90, 180, 275, 365, 730, 1095, 1460, 1825].map(partFor),
    ['set', 'day', 'day', 'week', 'week', 'month', 'month', 'quarter', 'quarter', 'year', 'year']
  );
});

test('part labels fit each range and mark the part holding today', () => {
  assert.deepEqual(partOf('day', 0, NOW), { key: 'd0', label: 'Today', today: true });
  assert.equal(partOf('day', 1, NOW).label, 'Dec 10');
  assert.deepEqual(partOf('week', 6, NOW), { key: 'w0', label: 'This week', today: true });
  assert.equal(partOf('week', 7, NOW).label, 'Nov 28');
  assert.equal(partOf('month', 0, NOW).label, 'Dec');
  assert.equal(partOf('month', 20, NOW).label, 'Nov');
  assert.equal(partOf('month', 400, NOW).label, "Nov '25");
  assert.deepEqual(partOf('quarter', 0, NOW), { key: 'q2026-4', label: 'Q4', today: true });
  assert.equal(partOf('quarter', 500, NOW).label, "Q3 '25");
  assert.deepEqual(partOf('year', 500, NOW), { key: 'y2025', label: '2025', today: false });
});

test('1 day: one bar per set checked off today, every bar today, pounds and reps from that set', () => {
  const sessions = sessionsFor(history, BENCH, [row(155, 8), row(165, 6), row(160, 8, false)]);
  const bars = barsFor(sessions, 1, NOW);
  assert.deepEqual(bars.map((b) => [b.label, b.weight, b.reps, b.today]), [
    ['Set 1', 155, 8, true],
    ['Set 2', 165, 6, true],
  ]);
});

test('7 days: one bar per day with the top set of that day, today last and highlighted', () => {
  const sessions = sessionsFor(history, BENCH, [row(155, 10), row(165, 6)]);
  const bars = barsFor(sessions, 7, NOW);
  assert.deepEqual(bars.map((b) => [b.label, b.weight, b.reps, b.today]), [
    ['Dec 6', 150, 8, false],
    ['Dec 10', 155, 8, false],
    ['Today', 165, 6, true],
  ]);
});

test('longer ranges group into weeks, months, quarters and years; older sessions drop out', () => {
  const sessions = sessionsFor(history, BENCH, [row(165, 6)]);
  assert.deepEqual(barsFor(sessions, 90, NOW).map((b) => [b.label, b.weight]), [
    ['Oct 31', 140],
    ['This week', 165],
  ]);
  assert.deepEqual(barsFor(sessions, 365, NOW).map((b) => b.label), ['May', 'Nov', 'Dec']);
  assert.deepEqual(barsFor(sessions, 1095, NOW).map((b) => [b.label, b.weight]), [
    ["Q3 '25", 115],
    ['Q2', 130],
    ['Q4', 165],
  ]);
  assert.deepEqual(barsFor(sessions, 1825, NOW).map((b) => [b.label, b.weight, b.today]), [
    ['2025', 115, false],
    ['2026', 165, true],
  ]);
});

test('checking off a set moves today\'s bar and its reps together', () => {
  const rows = [row(155, 8), row(175, 4, false)];
  const before = barsFor(sessionsFor(history, BENCH, rows), 30, NOW).at(-1)!;
  assert.deepEqual([before.weight, before.reps], [155, 8]);
  rows[1] = row(175, 4);
  const after = barsFor(sessionsFor(history, BENCH, rows), 30, NOW).at(-1)!;
  assert.deepEqual([after.weight, after.reps], [175, 4]);
});

test('best set, one-rep max (Epley) and sessions count the range only, the workout in progress included', () => {
  const stats = rangeStats(sessionsFor(history, BENCH, [row(160, 8)]), 7, 'lb', NOW);
  assert.deepEqual(stats.best, { weight: 160, reps: 8 });
  assert.equal(stats.sessions, 3);
  assert.equal(Math.round(stats.oneRepMax * 10) / 10, Math.round(epley([{ weight: 160, reps: 8 }]) * 10) / 10);
  assert.equal(rangeStats(sessionsFor(history, BENCH, []), 1, 'lb', NOW).sessions, 0);
  assert.equal(rangeStats(sessionsFor(history, BENCH, []), 1825, 'lb', NOW).sessions, 5);
});

test('the comparison line is against the first part of the range', () => {
  const sessions = sessionsFor(history, BENCH, [row(160, 8)]);
  assert.equal(comparisonLine(sessions, 7, 'lb', NOW), 'Today you are 10 lb above where this range started.');
  assert.equal(comparisonLine(sessions, 1825, 'lb', NOW), 'Today you are 45 lb above where this range started.');
  assert.equal(comparisonLine(sessionsFor(history, BENCH, [row(150, 8)]), 7, 'lb', NOW), 'Today you are level with where this range started.');
  assert.equal(comparisonLine(sessionsFor(history, BENCH, [row(135, 8)]), 7, 'kg', NOW), 'Today you are 15 kg below where this range started.');
  assert.equal(comparisonLine(sessionsFor(history, BENCH, []), 7, 'lb', NOW), 'Check off a set to see where today stands.');
  assert.equal(comparisonLine(sessionsFor(history, BENCH, []), 1, 'lb', NOW), null);
});

test('1 day compares with today\'s first set; one part holding today compares with its first session', () => {
  const sessions = sessionsFor(history, BENCH, [row(155, 8), row(165, 6)]);
  assert.equal(comparisonLine(sessions, 1, 'lb', NOW), 'Today you are 10 lb above where this range started.');
  // 90 days: the week holding today also holds Dec 6 and Dec 10, but the first part is the week of Oct 31 (140 lb).
  assert.equal(comparisonLine(sessions, 90, 'lb', NOW), 'Today you are 25 lb above where this range started.');
  const onlyToday = sessionsFor([workout(30, BENCH, [row(100, 5)])], BENCH, [row(110, 5)]);
  assert.equal(comparisonLine(onlyToday, 7, 'lb', NOW), 'Today is your only session in this range.');
  const sameWeek = sessionsFor([workout(2, BENCH, [row(100, 5)])], BENCH, [row(110, 5)]);
  assert.equal(comparisonLine(sameWeek, 90, 'lb', NOW), 'Today you are 10 lb above where this range started.');
});

test('bodyweight compares reps', () => {
  const pushUps = sessionsFor([workout(1, 'push-up', [row(0, 15), row(0, 12)])], 'push-up', [row(0, 16)]);
  assert.equal(comparisonLine(pushUps, 7, 'lb', NOW), 'Today you are 1 rep above where this range started.');
  const stats = rangeStats(pushUps, 7, 'lb', NOW);
  assert.equal(stats.bodyweight, true);
  assert.deepEqual(stats.bars.map((b) => b.reps), [15, 16]);
});

test('not enough history: a new exercise shows today\'s sets at any range and no comparison line', () => {
  const stats = rangeStats(sessionsFor(history, 'dumbbell-lateral-raise', [row(20, 12), row(20, 10)]), 90, 'lb', NOW);
  assert.equal(stats.enoughHistory, false);
  assert.deepEqual(stats.bars.map((b) => [b.label, b.weight, b.reps]), [
    ['Set 1', 20, 12],
    ['Set 2', 20, 10],
  ]);
  assert.equal(stats.comparison, null);
  assert.equal(stats.sessions, 1);
  const none = rangeStats(sessionsFor(history, 'dumbbell-lateral-raise', []), 90, 'lb', NOW);
  assert.deepEqual([none.enoughHistory, none.bars.length, none.best, none.sessions], [false, 0, null, 0]);
  assert.equal(rangeStats(sessionsFor(history, BENCH, []), 90, 'lb', NOW).enoughHistory, true);
});
