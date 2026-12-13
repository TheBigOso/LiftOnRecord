/**
 * The year calendar on Stats (GYM-913): one column for each week of the year, one row for each weekday (Monday
 * first, Ryan's decision in GYM-272), and a square for each day that is orange when a workout was finished on it.
 * Pure functions with no app imports, so node runs year-calendar.test.ts.
 *
 * Days are the person's own local days ("YYYY-MM-DD"), the same keys as the week strip and the Workout history
 * (src/home/calendar.ts), so a workout finished at 23:59 is on that day wherever the person is.
 */

import { addDays, daysBetweenKeys, daysFrom, longDay, monthShort, weekDays, weekdayHeads, weekStart } from '../home/calendar';

/** One week: its seven days in order, with null for days of another year (blank squares). */
export type YearWeek = (string | null)[];

/** The weeks of `year`, from the week that holds January 1 to the week that holds December 31. */
export function yearWeeks(year: number): YearWeek[] {
  const first = `${year}-01-01`;
  const last = `${year}-12-31`;
  const weeks: YearWeek[] = [];
  for (let start = weekStart(first); daysFrom(start, last) >= 0; start = addDays(start, 7)) {
    weeks.push(weekDays(start).map((key) => (key.slice(0, 4) === String(year) ? key : null)));
  }
  return weeks;
}

/** The week (column) each month starts in, for the month names over the calendar. */
export function monthColumns(year: number): { month: number; label: string; column: number }[] {
  const start = weekStart(`${year}-01-01`);
  return Array.from({ length: 12 }, (_, month) => {
    const first = `${year}-${String(month + 1).padStart(2, '0')}-01`;
    return { month, label: monthShort(month), column: Math.floor(daysFrom(start, first) / 7) };
  });
}

/** The weekday names down the side, Monday first: only every other one is shown, as on most year calendars. */
export function rowLabels(): string[] {
  return weekdayHeads().map((head, index) => (index % 2 === 0 ? head : ''));
}

/** How a day looks: 0 no workout, 1 one workout, 2 two or more (both are listed when the day is tapped). */
export function heatLevel(count: number): 0 | 1 | 2 {
  if (count <= 0) return 0;
  return count === 1 ? 1 : 2;
}

/** Workouts and days trained in `year`, counting only days up to today. */
export function yearTotals<T>(days: Map<string, T[]>, year: number, today: string): { workouts: number; days: number } {
  let workouts = 0;
  let trained = 0;
  for (const key of daysBetweenKeys(`${year}-01-01`, `${year}-12-31`)) {
    if (daysFrom(key, today) < 0) break;
    const count = days.get(key)?.length ?? 0;
    workouts += count;
    if (count > 0) trained += 1;
  }
  return { workouts, days: trained };
}

/** "12 workouts on 10 days in 2026", "No workouts in 2025". */
export function yearSummary(totals: { workouts: number; days: number }, year: number): string {
  if (totals.workouts === 0) return `No workouts in ${year}`;
  const workouts = `${totals.workouts} ${totals.workouts === 1 ? 'workout' : 'workouts'}`;
  if (totals.days === totals.workouts) return `${workouts} in ${year}`;
  return `${workouts} on ${totals.days} ${totals.days === 1 ? 'day' : 'days'} in ${year}`;
}

/** What a screen reader says for a day: "Wednesday, Dec 9: 2 workouts", "Rest day", "still to come". */
export function daySpoken(key: string, count: number, today: string): string {
  const name = longDay(key, today);
  if (daysFrom(key, today) < 0) return `${name}, still to come`;
  if (count === 0) return `${name}, rest day`;
  return `${name}: ${count} ${count === 1 ? 'workout' : 'workouts'}`;
}

/** The years the calendar can page between: back to the year of the oldest workout, never past this year. */
export function yearBounds(oldest: string | null, today: string): { first: number; last: number } {
  const last = Number(today.slice(0, 4));
  const first = oldest ? Math.min(last, Number(oldest.slice(0, 4))) : last;
  return { first, last };
}

/** The day picked when a year opens: the newest day with a workout in it up to today, else null. */
export function newestInYear<T>(days: Map<string, T[]>, year: number, today: string): string | null {
  let newest: string | null = null;
  for (const key of days.keys()) {
    if (key.slice(0, 4) !== String(year) || daysFrom(key, today) < 0) continue;
    if (!newest || key > newest) newest = key;
  }
  return newest;
}

/**
 * The day a tap on a month opens in the month view (Workout history): the newest day with a workout in that month up
 * to today, else the first of the month (or today, in this month). Null for a month that has not started yet.
 * Ryan, 2026-12-12 (#999): the year view is for looking, so the month is what is tapped, not a small square.
 */
export function monthOpenDay<T>(days: Map<string, T[]>, year: number, month: number, today: string): string | null {
  const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;
  const first = `${prefix}-01`;
  if (daysFrom(first, today) < 0) return null;
  let newest: string | null = null;
  for (const key of days.keys()) {
    if (key.slice(0, 7) !== prefix || daysFrom(key, today) < 0) continue;
    if (!newest || key > newest) newest = key;
  }
  return newest ?? first;
}

/** How many weeks (columns) a month's name spans over the calendar: from its first week to the next month's first week. */
export function monthSpan(year: number, month: number, weeks: number): number {
  const columns = monthColumns(year);
  const next = month + 1 < 12 ? columns[month + 1].column : weeks;
  return Math.max(1, next - columns[month].column);
}

/**
 * The size of one square and the space between squares, from the width there is. Wide screens fit the whole year;
 * narrow ones keep the squares at 16 px and scroll sideways, opening on the newest weeks. The squares are small on
 * purpose and only for looking (Ryan, 2026-12-12: "Keep small squares, make tapping a day optional"); the month
 * names over them are what is tapped.
 */
export function cellSize(width: number, weeks: number, labelWidth: number): { cell: number; gap: number; scroll: boolean } {
  const gap = 3;
  const pitch = Math.floor((width - labelWidth) / Math.max(1, weeks));
  if (pitch >= 13) return { cell: Math.min(pitch, 22) - gap, gap, scroll: false };
  return { cell: 16, gap, scroll: true };
}
