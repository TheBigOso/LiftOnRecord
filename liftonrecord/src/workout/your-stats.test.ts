/// <reference types="node" />
/**
 * Node unit test for workout/your-stats.ts (GYM-61, GYM-84.2, GYM-65.5): the Exercise page's Your stats for one
 * exercise and one stop of the time slider, including the workout in progress. Run with scripts/check-stats-server.py.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { barsFor, comparisonLine, dayLabel, epley, rangeStats, sessionsFor, topSet, type LoggedSet, type PastWorkout } from './your-stats';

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

test('a day reads Today, its date, or its date with the year when it is another year', () => {
  assert.deepEqual([dayLabel(0, NOW), dayLabel(1, NOW), dayLabel(400, NOW)], ['Today', 'Dec 10', "Nov 6 '25"]);
});

test('1 day: one bar per set checked off today, every bar today, pounds and reps from that set', () => {
  const sessions = sessionsFor(history, BENCH, [row(155, 8), row(165, 6), row(160, 8, false)]);
  const bars = barsFor(sessions, 1, NOW);
  assert.deepEqual(bars.map((b) => [b.label, b.weight, b.reps, b.today]), [
    ['Set 1', 155, 8, true],
    ['Set 2', 165, 6, true],
  ]);
});

test('7 days: seven days with the top set of each, the empty ones blank, today last and highlighted', () => {
  const sessions = sessionsFor(history, BENCH, [row(155, 10), row(165, 6)]);
  const bars = barsFor(sessions, 7, NOW);
  assert.deepEqual(bars.map((b) => [b.label, b.weight, b.reps, b.today]), [
    ['Dec 5', 0, 0, false],
    ['Dec 6', 150, 8, false],
    ['Dec 7', 0, 0, false],
    ['Dec 8', 0, 0, false],
    ['Dec 9', 0, 0, false],
    ['Dec 10', 155, 8, false],
    ['Today', 165, 6, true],
  ]);
  assert.deepEqual(bars.map((b) => !!b.blank), [true, false, true, true, true, false, false]);
});

test('longer ranges: one bar for every time the exercise was done; older sessions drop out', () => {
  const sessions = sessionsFor(history, BENCH, [row(165, 6)]);
  assert.deepEqual(barsFor(sessions, 30, NOW).map((b) => [b.label, b.weight]), [['Dec 6', 150], ['Dec 10', 155], ['Today', 165]]);
  assert.deepEqual(barsFor(sessions, 90, NOW).map((b) => b.weight), [140, 150, 155, 165]);
  assert.deepEqual(barsFor(sessions, 365, NOW).map((b) => b.weight), [130, 140, 150, 155, 165]);
  assert.deepEqual(barsFor(sessions, 1825, NOW).map((b) => b.weight), [115, 130, 140, 150, 155, 165]);
  const tenTimes = Array.from({ length: 10 }, (_, i) => workout(i * 8, BENCH, [row(200 - i, 5)]));
  assert.equal(barsFor(sessionsFor(tenTimes, BENCH, []), 90, NOW).length, 10);
});

test('with nothing logged, 7 days shows seven blank days and the other ranges have no bars', () => {
  const longAgo = sessionsFor([workout(40, BENCH, [row(140, 8)])], BENCH, []);
  const week = barsFor(longAgo, 7, NOW);
  assert.equal(week.length, 7);
  assert.ok(week.every((bar) => bar.blank) && week[6].label === 'Today');
  assert.equal(rangeStats(longAgo, 7, 'lb', NOW).bodyweight, false);
  assert.deepEqual(barsFor(longAgo, 1, NOW), []);
  assert.deepEqual(barsFor(longAgo, 30, NOW), []);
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

test('the comparison line is against the first session of the range', () => {
  const sessions = sessionsFor(history, BENCH, [row(160, 8)]);
  assert.equal(comparisonLine(sessions, 7, 'lb'), 'Today you are 10 lb above where this range started.');
  assert.equal(comparisonLine(sessions, 1825, 'lb'), 'Today you are 45 lb above where this range started.');
  assert.equal(comparisonLine(sessionsFor(history, BENCH, [row(150, 8)]), 7, 'lb'), 'Today you are level with where this range started.');
  assert.equal(comparisonLine(sessionsFor(history, BENCH, [row(135, 8)]), 7, 'kg'), 'Today you are 15 kg below where this range started.');
  assert.equal(comparisonLine(sessionsFor(history, BENCH, []), 7, 'lb'), 'Check off a set to see where today stands.');
  assert.equal(comparisonLine(sessionsFor(history, BENCH, []), 1, 'lb'), null);
});

test('1 day compares with today\'s first set; longer ranges with their first session', () => {
  const sessions = sessionsFor(history, BENCH, [row(155, 8), row(165, 6)]);
  assert.equal(comparisonLine(sessions, 1, 'lb'), 'Today you are 10 lb above where this range started.');
  // 90 days: the first session is 40 days ago (140 lb).
  assert.equal(comparisonLine(sessions, 90, 'lb'), 'Today you are 25 lb above where this range started.');
  const onlyToday = sessionsFor([workout(30, BENCH, [row(100, 5)])], BENCH, [row(110, 5)]);
  assert.equal(comparisonLine(onlyToday, 7, 'lb'), 'Today is your only session in this range.');
  const sameWeek = sessionsFor([workout(2, BENCH, [row(100, 5)])], BENCH, [row(110, 5)]);
  assert.equal(comparisonLine(sameWeek, 90, 'lb'), 'Today you are 10 lb above where this range started.');
});

test('bodyweight compares reps', () => {
  const pushUps = sessionsFor([workout(1, 'push-up', [row(0, 15), row(0, 12)])], 'push-up', [row(0, 16)]);
  assert.equal(comparisonLine(pushUps, 7, 'lb'), 'Today you are 1 rep above where this range started.');
  const stats = rangeStats(pushUps, 7, 'lb', NOW);
  assert.equal(stats.bodyweight, true);
  assert.deepEqual(stats.bars.filter((b) => !b.blank).map((b) => b.reps), [15, 16]);
});

test('not enough history: a new exercise follows the range (GYM-358) and has no comparison line', () => {
  const sessions = sessionsFor(history, 'dumbbell-lateral-raise', [row(20, 12), row(20, 10)]);
  assert.deepEqual(rangeStats(sessions, 7, 'lb', NOW).bars.filter((b) => !b.blank).map((b) => [b.label, b.weight, b.reps]), [['Today', 20, 12]]);
  assert.deepEqual(rangeStats(sessions, 90, 'lb', NOW).bars.map((b) => b.label), ['Today']);
  const stats = rangeStats(sessions, 1, 'lb', NOW);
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

test('an exercise logged by time shows its minutes, without older sets (GYM-471)', () => {
  const day = (daysAgo: number, sets: { weight: number; reps: number; done: boolean; minutes?: number }[]) => ({ key: `d${daysAgo}`, daysAgo, exercises: [{ id: 'run', sets }] });
  const past = [day(2, [{ weight: 0, reps: 0, minutes: 20, done: true }]), day(4, [{ weight: 0, reps: 10, done: true }])];
  const stats = rangeStats(sessionsFor(past, 'run', [{ weight: 0, reps: 0, minutes: 30, done: true }], true), 30, 'lb', undefined, true);
  assert.deepEqual(stats.bars.map((bar) => bar.reps), [20, 30]);
  assert.equal(stats.comparison, 'Today you are 10 min above where this range started.');
});
