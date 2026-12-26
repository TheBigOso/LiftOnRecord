import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addDays, dayKeyAt } from './calendar';
import { gapText, hasLogs, isDue, notTrained } from './not-trained';

const map = (entries: [string, string[][]][]) => new Map(entries.map(([key, list]) => [key, list.map((groups) => ({ groups }))]));

test('GYM-906: groups ranked by days since last trained, never trained first', () => {
  const today = '2026-12-11';
  const days = map([
    ['2026-12-11', [['Chest']]],
    ['2026-12-09', [['Back', 'Arms']]],
    ['2026-12-02', [['Legs'], ['Back']]],
    ['2026-12-14', [['Core']]],
  ]);
  const ranked = notTrained(days, today);
  assert.deepEqual(ranked, [
    { group: 'Shoulders', days: null },
    { group: 'Glutes', days: null },
    { group: 'Core', days: null },
    { group: 'Legs', days: 9 },
    { group: 'Back', days: 2 },
    { group: 'Arms', days: 2 },
    { group: 'Chest', days: 0 },
  ]);
});

test('GYM-906: the newest workout of a group wins, across a month and a year', () => {
  const days = map([
    ['2026-11-28', [['Glutes']]],
    ['2026-12-30', [['Glutes']]],
  ]);
  assert.deepEqual(notTrained(days, '2027-01-02').find((gap) => gap.group === 'Glutes'), { group: 'Glutes', days: 3 });
});

test('GYM-906: words, orange and hiding with no logs', () => {
  assert.equal(gapText(null), 'Not trained yet');
  assert.equal(gapText(0), 'Today');
  assert.equal(gapText(1), '1 day');
  assert.equal(gapText(9), '9 days');
  assert.equal(isDue(null), true);
  assert.equal(isDue(6), false);
  assert.equal(isDue(7), true);
  assert.equal(hasLogs(new Map()), false);
  assert.equal(hasLogs(new Map([['2026-12-11', []]])), false);
  assert.equal(hasLogs(map([['2026-12-11', [['Chest']]]])), true);
});

test('GYM-906: days follow the local time zone of this run', () => {
  // A workout finished at 23:30 local time yesterday is 1 day ago, whatever the zone.
  const now = new Date();
  const lateYesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 23, 30).getTime();
  const today = dayKeyAt(now.getTime());
  const key = dayKeyAt(lateYesterday);
  assert.equal(key, addDays(today, -1));
  assert.equal(notTrained(map([[key, [['Chest']]]]), today).find((gap) => gap.group === 'Chest')?.days, 1);
});
