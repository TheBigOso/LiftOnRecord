/// <reference types="node" />
/**
 * Node unit test for workout/auto-close.ts (GYM-462): when a workout left open closes, and at which moment it ends.
 * Run with scripts/check-workout-dates.py, in more than one time zone.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { closedMessage, closeAfterMs, forgottenEnd, type OpenWorkout } from './auto-close';

const minute = 60_000;
const at = (day: number, hour: number, min = 0) => new Date(2026, 11, day, hour, min).getTime();
const open = (change: Partial<OpenWorkout> = {}): OpenWorkout => ({ startedAt: at(30, 17), lastEntryAt: at(30, 18), checkedSets: 12, ...change });

test('it stays open up to 8 hours after the last set, and closes after that', () => {
  assert.equal(forgottenEnd(open(), at(30, 18) + closeAfterMs), null);
  assert.equal(forgottenEnd(open(), at(30, 18) + closeAfterMs + 1), at(30, 18, 15));
});

test('a long session is not cut off: the 8 hours count from the last set, not from the start', () => {
  assert.equal(forgottenEnd(open({ startedAt: at(30, 6), lastEntryAt: at(30, 15) }), at(30, 16)), null);
});

test('it ends 15 minutes after the last set, however late it is found', () => {
  assert.equal(forgottenEnd(open(), at(31, 15)), at(30, 18, 15));
  assert.equal(forgottenEnd(open(), new Date(2027, 1, 3).getTime()), at(30, 18, 15));
});

test('the 15 minutes never move it to the next day', () => {
  const end = forgottenEnd(open({ lastEntryAt: at(30, 23, 50) }), at(31, 15));
  assert.equal(end, at(31, 0) - 1);
});

test('a workout past midnight ends on the day of its last set', () => {
  assert.equal(forgottenEnd(open({ startedAt: at(30, 23), lastEntryAt: at(31, 0, 30) }), at(31, 15)), at(31, 0, 45));
});

test('with no time for its sets it is dated from its start, 2.5 minutes a checked set', () => {
  assert.equal(forgottenEnd(open({ lastEntryAt: 0 }), at(31, 15)), at(30, 17, 30));
  // A time from an earlier workout does not count.
  assert.equal(forgottenEnd(open({ lastEntryAt: at(29, 18) }), at(31, 15)), at(30, 17, 30));
});

test('no start, or a clock set back, closes nothing', () => {
  assert.equal(forgottenEnd(open({ startedAt: 0 }), at(31, 15)), null);
  assert.equal(forgottenEnd(open(), at(29, 12)), null);
});

test('a reopened workout gets 8 hours again, and with no new set it ends where it ended before', () => {
  const again = open({ lastEntryAt: 0, reopened: { at: at(31, 9), end: at(30, 18, 5) } });
  assert.equal(forgottenEnd(again, at(31, 16)), null);
  assert.equal(forgottenEnd(again, at(31, 18)), at(30, 18, 5));
  assert.equal(forgottenEnd({ ...again, lastEntryAt: at(31, 9) + minute }, at(31, 18)), at(31, 9, 16));
});

test('Home says what was saved and where', () => {
  assert.match(closedMessage(1, 'Wednesday, Dec 30'), /1 checked set is saved on Wednesday, Dec 30\.$/);
  assert.match(closedMessage(12, 'Wednesday, Dec 30'), /12 checked sets are saved on/);
  assert.match(closedMessage(0, 'Wednesday, Dec 30'), /nothing was saved\.$/);
});
