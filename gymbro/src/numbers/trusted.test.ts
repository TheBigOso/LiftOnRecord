/// <reference types="node" />
/**
 * Node unit test for GYM-917, numbers you can trust: the decimal comma ("62,5" saves as 62.5) on the body weight and
 * set boxes, the odd-jump question (7.8 after 78 asks first), workout length across long breaks, and the day math
 * Stats uses at 11:59 pm. scripts/check-trusted-numbers.py runs it 10 times, alternating Los Angeles (UTC-8) and
 * Tokyo (UTC+9) with UTC and other zones, so every day check is proven on both sides of UTC.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { parseWeight as parseBodyWeight, dayNumber, dayText } from '../profile/units';
import { dayKey } from '../stats/adapter';
import { daysBetween, localDay } from '../sync/domain';
import { logUpNext } from '../workout/log-bar-rules';
import { parseCount, parseReps, parseWeight as parseSetWeight } from '../workout/sets';

import { localDaysBetween, normalizeDecimal, oddJump, setWeightQuestion, weighInQuestion, workoutMinutes } from './trusted';

const MIN = 60000;
/** A local time on the phone's own clock (whatever TZ the run uses). Month is 1 to 12. */
const at = (y: number, mo: number, d: number, h = 0, mi = 0, s = 0) => new Date(y, mo - 1, d, h, mi, s).getTime();

test('the run is in the time zone the check asked for', () => {
  const zone = process.env.TZ ?? '';
  const offset = -new Date(2026, 0, 15).getTimezoneOffset() / 60 || 0;
  if (zone === 'America/Los_Angeles') assert.equal(offset, -8, 'UTC-8 in January');
  if (zone === 'Asia/Tokyo') assert.equal(offset, 9, 'UTC+9');
  if (zone === 'UTC') assert.equal(offset, 0);
});

test('a decimal comma reads as a point, a thousands comma is dropped', () => {
  assert.equal(normalizeDecimal('62,5'), '62.5');
  assert.equal(normalizeDecimal(' 62,5 '), '62.5');
  assert.equal(normalizeDecimal(',5'), '.5');
  assert.equal(normalizeDecimal('62,55'), '62.55');
  assert.equal(normalizeDecimal('1,000'), '1000');
  assert.equal(normalizeDecimal('1,234.5'), '1234.5');
  assert.equal(normalizeDecimal('62.5'), '62.5');
  assert.equal(normalizeDecimal('6,2,5'), '6,2,5', 'two commas are left for the box to refuse');
});

test('"62,5" saves as 62.5 in the body weight box', () => {
  assert.deepEqual(parseBodyWeight('62,5', 'kg'), { unit: 'kg', value: 62.5 });
  assert.deepEqual(parseBodyWeight('205,5', 'lb'), { unit: 'lb', value: 205.5 });
  assert.deepEqual(parseBodyWeight('62.5', 'kg'), { unit: 'kg', value: 62.5 });
  assert.equal(parseBodyWeight('62,55', 'kg'), null, 'still one decimal digit at most');
  assert.equal(parseBodyWeight('6,2,5', 'kg'), null);
});

test('"62,5" saves as 62.5 on a set, not 625', () => {
  assert.deepEqual(parseSetWeight('62,5', 'kg'), { value: 62.5 });
  assert.deepEqual(parseSetWeight('1,000', 'lb'), { value: 1000 }, 'a thousands comma still works');
  assert.deepEqual(parseSetWeight('62.5', 'kg'), { value: 62.5 });
  assert.deepEqual(parseReps('8,5'), { value: 8.5 });
  assert.deepEqual(parseCount('4,5'), { value: 4.5 });
  assert.ok('error' in (parseSetWeight('62,55', 'kg') ?? {}), 'two decimal digits say why instead of saving 6255');
});

test('a weight more than 15 percent off the last one is asked about', () => {
  assert.deepEqual(oddJump(78, 7.8), { percent: 90, direction: 'less' });
  assert.deepEqual(oddJump(100, 147), { percent: 47, direction: 'more' });
  assert.equal(oddJump(100, 115), null, 'exactly 15 percent is fine');
  assert.equal(oddJump(100, 85), null, 'exactly 15 percent down is fine');
  assert.notEqual(oddJump(100, 115.1), null);
  assert.notEqual(oddJump(100, 84.9), null);
  assert.equal(oddJump(78, 80), null);
  assert.equal(oddJump(0, 50), null, 'bodyweight last time: nothing to compare');
  assert.equal(oddJump(undefined, 50), null, 'no last one');
  assert.equal(oddJump(50, 0), null, 'bodyweight now');
});

test('a body weight of 7.8 after 78 asks first', () => {
  const question = weighInQuestion(78, 7.8, 'kg');
  assert.equal(question, '7.8 kg is 90% less than your last weigh-in, 78 kg. Save it anyway?');
  assert.equal(weighInQuestion(78, 77.4, 'kg'), null, 'a normal day does not ask');
  assert.equal(weighInQuestion(null, 7.8, 'kg'), null, 'the first weigh-in does not ask');
  assert.equal(weighInQuestion(171.96, 172, 'lb'), null);
});

test('a set weight far off last time asks before it is kept', () => {
  assert.equal(setWeightQuestion(135, 1350, 'lb'), '1,350 lb is 900% more than last time, 135 lb. Keep it?');
  assert.equal(setWeightQuestion(135, 145, 'lb'), null, 'a normal step up does not ask');
  assert.equal(setWeightQuestion(0, 135, 'lb'), null);
});

test('workout length leaves out breaks of more than 30 minutes', () => {
  const start = at(2026, 12, 12, 10, 0);
  const sets = [start + 5 * MIN, start + 10 * MIN];
  // Back four hours later for one more set, then Finish.
  const back = at(2026, 12, 12, 14, 0);
  assert.equal(workoutMinutes(start, back + 5 * MIN, [...sets, back]), 15, '10 minutes before the break, 5 after');
  assert.equal(workoutMinutes(start, start + 40 * MIN, [start + 5 * MIN, start + 15 * MIN, start + 25 * MIN, start + 35 * MIN]), 40, 'no long gap: all of it');
  assert.equal(workoutMinutes(start, start + 31 * MIN, [start + 30 * MIN]), 31, 'a gap of exactly 30 minutes counts');
  assert.equal(workoutMinutes(start, start + 32 * MIN, [start + 31 * MIN]), 1, 'a gap of 31 minutes does not');
  // A workout left open overnight: its sets were done in the evening, Finish pressed next morning.
  const evening = at(2026, 12, 12, 19, 0);
  assert.equal(workoutMinutes(evening, at(2026, 12, 13, 8, 0), [evening + 10 * MIN, evening + 20 * MIN, evening + 45 * MIN]), 45);
  assert.equal(workoutMinutes(start, start + 50 * MIN, []), 50, 'no set times (older workouts): start to finish');
  assert.equal(workoutMinutes(undefined, start), null);
  assert.equal(workoutMinutes(start, start - MIN), null, 'finish before start');
  assert.equal(workoutMinutes(start, start + 20 * MIN, [start - MIN, undefined, start + 99 * MIN, start + 10 * MIN]), 20, 'times outside the workout are ignored');
});

test('workout length across midnight and a daylight saving change is the real time', () => {
  // 11:30 pm to 12:20 am: 50 minutes in every zone.
  const start = at(2026, 12, 12, 23, 30);
  assert.equal(workoutMinutes(start, start + 50 * MIN, [start + 15 * MIN, start + 40 * MIN]), 50);
  // Across the US spring change (1:30 am to 3:30 am local on 8 Mar 2026 is one real hour in Los Angeles).
  const before = at(2026, 3, 8, 1, 30);
  const after = at(2026, 3, 8, 3, 30);
  const real = Math.round((after - before) / MIN);
  if (process.env.TZ === 'America/Los_Angeles') assert.equal(real, 60, 'the clock skips an hour');
  const everyQuarter = Array.from({ length: 8 }, (_, i) => before + (i + 1) * 15 * MIN);
  assert.equal(workoutMinutes(before, after, everyQuarter), real);
});

test('Stats days at 11:59 pm: a workout counts on its own day', () => {
  const late = at(2026, 12, 12, 23, 59);
  assert.equal(localDaysBetween(late, at(2026, 12, 12, 23, 59, 30)), 0, '11:59 pm, still today');
  assert.equal(localDaysBetween(late, at(2026, 12, 13, 0, 0, 30)), 1, 'one minute later it is yesterday');
  assert.equal(localDaysBetween(at(2026, 12, 13, 0, 0), at(2026, 12, 13, 23, 59)), 0, 'midnight and 11:59 pm are the same day');
  assert.equal(localDaysBetween(at(2026, 12, 6, 23, 59), at(2026, 12, 12, 23, 59)), 6, 'the 7 day range holds 0 to 6 days ago');
  assert.equal(localDaysBetween(at(2026, 12, 5, 23, 59), at(2026, 12, 12, 0, 1)), 7, 'and a week ago is the 8th day');
  assert.equal(localDaysBetween(at(2026, 12, 13, 1, 0), at(2026, 12, 12, 23, 0)), 0, 'never below 0');
});

test('Stats days across daylight saving changes and the year end', () => {
  assert.equal(localDaysBetween(at(2026, 3, 7, 23, 59), at(2026, 3, 9, 0, 1)), 2, 'US spring change');
  assert.equal(localDaysBetween(at(2026, 10, 31, 23, 59), at(2026, 11, 2, 0, 1)), 2, 'US fall change');
  assert.equal(localDaysBetween(at(2026, 3, 28, 23, 59), at(2026, 3, 30, 0, 1)), 2, 'Europe spring change');
  assert.equal(localDaysBetween(at(2026, 12, 31, 23, 59), at(2027, 1, 1, 0, 0)), 1, 'new year');
  assert.equal(localDaysBetween(at(2024, 2, 28, 23, 59), at(2024, 3, 1, 23, 59)), 2, 'leap day');
});

test('the day sent to the server and kept on the phone is the local day, also at 11:59 pm', () => {
  const late = at(2026, 12, 12, 23, 59);
  assert.equal(dayKey(new Date(late)), '2026-12-12', 'stats p_today');
  assert.equal(localDay(late), '2026-12-12', 'workout_sessions.day');
  assert.equal(localDay(at(2026, 12, 13, 0, 0)), '2026-12-13');
  assert.equal(daysBetween(localDay(late), localDay(at(2026, 12, 13, 0, 1))), 1);
  assert.equal(dayText(dayNumber(new Date(late))), '12 Dec 2026', 'a weigh-in at 11:59 pm is that day');
  assert.equal(dayNumber(new Date(at(2026, 12, 13, 0, 0, 30))) - dayNumber(new Date(late)), 1);
  assert.equal(dayText(dayNumber(new Date(at(2026, 1, 1, 0, 0)))), '1 Jan 2026');
});

test('checking off a set keeps the time it was checked, for workout length', () => {
  const rows = [
    { weight: 135, reps: 8, done: true, doneAt: 1000 },
    { weight: 135, reps: 8, done: false },
  ];
  const after = logUpNext(rows, 5000);
  assert.equal(after[1].done, true);
  assert.equal(after[1].doneAt, 5000);
  assert.equal(after[0].doneAt, 1000, 'an earlier set keeps its own time');
});
