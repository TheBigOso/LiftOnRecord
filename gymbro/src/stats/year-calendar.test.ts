/// <reference types="node" />
/**
 * Node unit test for stats/year-calendar.ts (GYM-913): weeks start on Monday, every day of the year is in exactly
 * one square, two workouts on one day both count, and days are the person's local days. Run with
 * scripts/check-year-calendar.py, which runs it 10 times in several time zones (GYM-100).
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { byDay, dayKeyAt, weekday } from '../home/calendar';

import { cellSize, daySpoken, heatLevel, monthColumns, monthOpenDay, monthSpan, newestInYear, rowLabels, yearBounds, yearSummary, yearTotals, yearWeeks } from './year-calendar';

test('every week starts on Monday and every day of the year is in exactly one square', () => {
  for (const year of [2024, 2025, 2026, 2027, 2028]) {
    const weeks = yearWeeks(year);
    const days = weeks.flat().filter((key): key is string => key !== null);
    const leap = year % 4 === 0;
    assert.equal(days.length, leap ? 366 : 365, `${year} has every day once`);
    assert.equal(new Set(days).size, days.length);
    assert.equal(days[0], `${year}-01-01`);
    assert.equal(days[days.length - 1], `${year}-12-31`);
    for (const week of weeks) {
      assert.equal(week.length, 7);
      const firstReal = week.findIndex((key) => key !== null);
      // The first real day of a week sits in the row of its own weekday, Monday on top.
      assert.equal((weekday(week[firstReal]!) + 6) % 7, firstReal);
    }
    assert.ok(weeks.length >= 53 && weeks.length <= 54);
  }
});

test('2026 starts on a Thursday: the first column has Monday to Wednesday blank', () => {
  const weeks = yearWeeks(2026);
  assert.deepEqual(weeks[0].slice(0, 4), [null, null, null, '2026-01-01']);
  assert.equal(weeks[weeks.length - 1].filter(Boolean).pop(), '2026-12-31');
});

test('month names sit over the week the month starts in', () => {
  const columns = monthColumns(2026);
  assert.equal(columns.length, 12);
  assert.deepEqual(columns[0], { month: 0, label: 'Jan', column: 0 });
  const weeks = yearWeeks(2026);
  for (const { month, column } of columns) {
    const first = `2026-${String(month + 1).padStart(2, '0')}-01`;
    assert.ok(weeks[column].includes(first), `${first} is in column ${column}`);
  }
});

test('weekday names down the side start on Monday, every other one shown', () => {
  assert.deepEqual(rowLabels(), ['Mo', '', 'We', '', 'Fr', '', 'Su']);
});

test('two workouts on one day both count, and the day shows as two or more', () => {
  const days = byDay([
    { key: 'a', day: '2026-12-09' },
    { key: 'b', day: '2026-12-09' },
    { key: 'c', day: '2026-12-01' },
    { key: 'c', day: '2026-12-01' }, // the same workout read again after sync counts once
  ]);
  assert.equal(heatLevel(days.get('2026-12-09')!.length), 2);
  assert.equal(heatLevel(days.get('2026-12-01')!.length), 1);
  assert.equal(heatLevel(0), 0);
  const totals = yearTotals(days, 2026, '2026-12-12');
  assert.deepEqual(totals, { workouts: 3, days: 2 });
  assert.equal(yearSummary(totals, 2026), '3 workouts on 2 days in 2026');
  assert.equal(daySpoken('2026-12-09', 2, '2026-12-12'), 'Wednesday, Dec 9: 2 workouts');
});

test('summary words', () => {
  assert.equal(yearSummary({ workouts: 0, days: 0 }, 2025), 'No workouts in 2025');
  assert.equal(yearSummary({ workouts: 1, days: 1 }, 2026), '1 workout in 2026');
  assert.equal(yearSummary({ workouts: 5, days: 5 }, 2026), '5 workouts in 2026');
  assert.equal(yearSummary({ workouts: 2, days: 1 }, 2026), '2 workouts on 1 day in 2026');
});

test('spoken days: rest, still to come, and the year when it is not this year', () => {
  assert.equal(daySpoken('2026-12-10', 0, '2026-12-12'), 'Thursday, Dec 10, rest day');
  assert.equal(daySpoken('2026-12-20', 0, '2026-12-12'), 'Sunday, Dec 20, still to come');
  assert.equal(daySpoken('2025-12-31', 1, '2026-01-02'), 'Wednesday, Dec 31, 2025: 1 workout');
});

test('days still to come are not counted', () => {
  const days = byDay([{ key: 'a', day: '2026-12-20' }, { key: 'b', day: '2026-12-11' }]);
  assert.deepEqual(yearTotals(days, 2026, '2026-12-12'), { workouts: 1, days: 1 });
  assert.equal(newestInYear(days, 2026, '2026-12-12'), '2026-12-11');
  assert.equal(newestInYear(days, 2025, '2026-12-12'), null);
});

test('paging: back to the year of the oldest workout, never past this year', () => {
  assert.deepEqual(yearBounds('2024-03-05', '2026-12-12'), { first: 2024, last: 2026 });
  assert.deepEqual(yearBounds(null, '2026-12-12'), { first: 2026, last: 2026 });
});

test('a workout finished late at night is on that local day, one just after midnight on the next', () => {
  // 23:59 and 00:01 on the person's own clock, five hours behind UTC (New York in winter).
  const offset = -300;
  const late = Date.UTC(2026, 11, 10, 4, 59); // Dec 9, 23:59 local
  const early = Date.UTC(2026, 11, 10, 5, 1); // Dec 10, 00:01 local
  const days = byDay([
    { key: 'late', day: dayKeyAt(late, offset) },
    { key: 'early', day: dayKeyAt(early, offset) },
  ]);
  assert.equal(days.get('2026-12-09')?.length, 1);
  assert.equal(days.get('2026-12-10')?.length, 1);
  // Thirteen hours ahead of UTC (Auckland in summer): the same moment is already Dec 10 there.
  assert.equal(dayKeyAt(late, 780), '2026-12-10');
  // This device's own zone always gives a real day of the year calendar.
  const own = dayKeyAt(late);
  assert.ok(yearWeeks(Number(own.slice(0, 4))).flat().includes(own));
});

test('square size: wide screens fit the year, phones scroll', () => {
  const desktop = cellSize(788, 53, 22);
  assert.equal(desktop.scroll, false);
  assert.ok((desktop.cell + desktop.gap) * 53 + 22 <= 788);
  const phone = cellSize(326, 53, 22);
  assert.equal(phone.scroll, true);
  assert.ok(phone.cell >= 16);
  assert.ok(cellSize(5000, 53, 22).cell <= 19);
});

test('Ryan 2026-12-12 (#999): a month name opens the month view; it needs no small square tapped', () => {
  const days = new Map<string, string[]>([
    ['2026-03-04', ['a']],
    ['2026-03-20', ['b']],
    ['2026-12-09', ['c', 'd']],
    ['2026-12-30', ['future']],
  ]);
  const today = '2026-12-12';
  // The newest workout day of that month up to today; the first of the month when it has none.
  assert.equal(monthOpenDay(days, 2026, 2, today), '2026-03-20');
  assert.equal(monthOpenDay(days, 2026, 11, today), '2026-12-09', 'a workout still to come is not opened');
  assert.equal(monthOpenDay(days, 2026, 0, today), '2026-01-01');
  assert.equal(monthOpenDay(new Map(), 2026, 11, today), '2026-12-01');
  // A month that has not started yet cannot be opened.
  assert.equal(monthOpenDay(days, 2026, 0, '2025-12-31'), null);
  assert.equal(monthOpenDay(days, 2027, 0, today), null);
  assert.equal(monthOpenDay(days, 2026, 11, '2026-12-01'), '2026-12-01');
  // Each month name is as wide as its weeks, 4 or more, so a 44 px tall name is a fair target at the narrowest fit.
  for (const year of [2024, 2025, 2026, 2027]) {
    const weeks = yearWeeks(year).length;
    const spans = Array.from({ length: 12 }, (_, month) => monthSpan(year, month, weeks));
    assert.ok(spans.every((span) => span >= 4 && span <= 6), `${year}: ${spans.join(',')}`);
    assert.equal(spans.reduce((a, b) => a + b, 0), weeks - monthColumns(year)[0].column, `${year} the names cover every week`);
    // The narrowest year view (a computer fits 13 px a week; a phone uses 19) still gives a name at least 44 px wide.
    assert.ok(Math.min(...spans) * 13 >= 44);
  }
});
