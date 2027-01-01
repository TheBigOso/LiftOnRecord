/**
 * Date logic for the week strip on Home and the Workout history calendar (GYM-272). Pure functions, no React.
 *
 * Days are local calendar days written as "YYYY-MM-DD" (the same form as `day` on workout_sessions and localDay in
 * src/sync). A workout counts on the day it was finished on the person's own clock, so one finished at 23:59 is on
 * that day and one at 00:01 is on the next. Adding days works on the date itself (in UTC), never by adding 24 hours,
 * so a daylight saving change can never skip or repeat a day.
 *
 * Weeks start on Monday, as in the ticket and the openGym card Ryan liked (open point in GYM-272; one constant here).
 */

import { areTimes, minutesIn, timeText } from '../exercises/timed';

/** 1 is Monday. Change to 0 for weeks that start on Sunday. */
export const weekStartsOn: 0 | 1 = 1;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEKDAYS_SHORT = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const WEEKDAYS_3 = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * The local day of a moment. `offsetMinutes` is the person's distance from UTC at that moment (east positive); it
 * defaults to this device's own zone, so the day is always the person's local date.
 */
export function dayKeyAt(time: number, offsetMinutes: number = -new Date(time).getTimezoneOffset()): string {
  const shifted = new Date(time + offsetMinutes * 60_000);
  return `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())}`;
}

/** Today on this device. */
export function todayKey(now: number = Date.now()): string {
  return dayKeyAt(now);
}

/**
 * Milliseconds from `now` to the next local midnight, at least 1. The week strip waits this long and then reads
 * today again, so "today" moves to the new day on its own instead of waiting for a reload (GYM-280).
 */
export function msToNextDay(now: number = Date.now()): number {
  const at = new Date(now);
  const next = new Date(at.getFullYear(), at.getMonth(), at.getDate() + 1, 0, 0, 0, 0).getTime();
  return Math.max(1, next - now);
}

function parts(key: string): { y: number; m: number; d: number } {
  const [y, m, d] = key.split('-').map(Number);
  return { y, m: m - 1, d };
}

function fromUtc(date: Date): string {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

/** True for a real "YYYY-MM-DD" date. */
export function isDayKey(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const { y, m, d } = parts(value);
  return fromUtc(new Date(Date.UTC(y, m, d))) === value;
}

export function addDays(key: string, days: number): string {
  const { y, m, d } = parts(key);
  return fromUtc(new Date(Date.UTC(y, m, d + days)));
}

/** Whole days from `from` to `to` (negative when `to` is earlier). */
export function daysFrom(from: string, to: string): number {
  const a = parts(from);
  const b = parts(to);
  return Math.round((Date.UTC(b.y, b.m, b.d) - Date.UTC(a.y, a.m, a.d)) / 86_400_000);
}

/** 0 is Sunday ... 6 is Saturday. */
export function weekday(key: string): number {
  const { y, m, d } = parts(key);
  return new Date(Date.UTC(y, m, d)).getUTCDay();
}

/** The first day of the week the day is in. */
export function weekStart(key: string): string {
  return addDays(key, -((weekday(key) - weekStartsOn + 7) % 7));
}

/** The seven days of the week that starts on `start`. */
export function weekDays(start: string): string[] {
  return Array.from({ length: 7 }, (_, index) => addDays(start, index));
}

/** "Mo", "Tu" ... in the order the week runs. */
export function weekdayHeads(): string[] {
  return Array.from({ length: 7 }, (_, index) => WEEKDAYS_SHORT[(index + weekStartsOn) % 7]);
}

/** The start of the week `offset` weeks from the week of `today` (0 this week, -1 last week). */
export function weekStartFor(today: string, offset: number): string {
  return addDays(weekStart(today), offset * 7);
}

/** "Dec 9". */
export function shortDay(key: string): string {
  const { m, d } = parts(key);
  return `${MONTHS[m]} ${d}`;
}

/** "Wednesday, Dec 9", with the year when it is not this year's ("Wednesday, Dec 31, 2025"). */
export function longDay(key: string, today?: string): string {
  const { y } = parts(key);
  const year = today && parts(today).y !== y ? `, ${y}` : '';
  return `${WEEKDAYS[weekday(key)]}, ${shortDay(key)}${year}`;
}

/** "Wed". */
export function weekdayName(key: string): string {
  return WEEKDAYS_3[weekday(key)];
}

/** "Nov 23 to 29", "Nov 30 to Dec 6", "Dec 28, 2026 to Jan 3, 2027". */
export function rangeText(first: string, last: string): string {
  const a = parts(first);
  const b = parts(last);
  if (a.y !== b.y) return `${shortDay(first)}, ${a.y} to ${shortDay(last)}, ${b.y}`;
  if (a.m !== b.m) return `${shortDay(first)} to ${shortDay(last)}`;
  return `${shortDay(first)} to ${b.d}`;
}

/** The title over the strip: "This week", "Last week", then the dates of the week. */
export function weekTitle(today: string, offset: number): string {
  if (offset === 0) return 'This week';
  if (offset === -1) return 'Last week';
  if (offset === 1) return 'Next week';
  const start = weekStartFor(today, offset);
  return rangeText(start, addDays(start, 6));
}

/** "December 2026". */
export function monthTitle(year: number, month: number): string {
  return `${MONTHS_LONG[month]} ${year}`;
}

/** "Jan" ... "Dec". */
export function monthShort(month: number): string {
  return MONTHS[month];
}

export function monthOf(key: string): { year: number; month: number } {
  const { y, m } = parts(key);
  return { year: y, month: m };
}

/** The month `offset` months away (month is 0 to 11). */
export function addMonths(year: number, month: number, offset: number): { year: number; month: number } {
  const total = year * 12 + month + offset;
  return { year: Math.floor(total / 12), month: ((total % 12) + 12) % 12 };
}

export function firstOfMonth(year: number, month: number): string {
  return `${year}-${pad(month + 1)}-01`;
}

export function lastOfMonth(year: number, month: number): string {
  return fromUtc(new Date(Date.UTC(year, month + 1, 0)));
}

/**
 * The month as calendar rows of seven, starting on the week's first day. Days of the next or previous month are null
 * (blank cells), so a row never shows another month's dates.
 */
export function monthGrid(year: number, month: number): (string | null)[][] {
  const first = firstOfMonth(year, month);
  const last = lastOfMonth(year, month);
  const rows: (string | null)[][] = [];
  for (let start = weekStart(first); daysFrom(start, last) >= 0; start = addDays(start, 7)) {
    rows.push(weekDays(start).map((key) => (key.slice(0, 7) === first.slice(0, 7) ? key : null)));
  }
  return rows;
}

/** Every day from `first` to `last`, both included. */
export function daysBetweenKeys(first: string, last: string): string[] {
  const count = daysFrom(first, last);
  return count < 0 ? [] : Array.from({ length: count + 1 }, (_, index) => addDays(first, index));
}

/** Anything with a local day: a finished workout on the device, or one from the history. */
export type DayItem = { day: string };

/**
 * The workouts of each day. Two workouts on one day are both kept (one mark, both listed). A workout seen twice
 * with the same key, such as one logged offline and read again after sync, is kept once.
 */
export function byDay<T extends DayItem & { key?: string }>(items: T[]): Map<string, T[]> {
  const days = new Map<string, T[]>();
  const seen = new Set<string>();
  for (const item of items) {
    if (item.key !== undefined) {
      if (seen.has(item.key)) continue;
      seen.add(item.key);
    }
    const list = days.get(item.day) ?? [];
    list.push(item);
    days.set(item.day, list);
  }
  return days;
}

/** How many workouts fall on the given days. */
export function countOn<T>(days: Map<string, T[]>, keys: string[]): number {
  return keys.reduce((sum, key) => sum + (days.get(key)?.length ?? 0), 0);
}

/** The newest day with a workout among `keys` that is not after today, or null. */
export function newestTrained<T>(days: Map<string, T[]>, keys: string[], today: string): string | null {
  for (let index = keys.length - 1; index >= 0; index -= 1) {
    const key = keys[index];
    if (daysFrom(key, today) >= 0 && days.has(key)) return key;
  }
  return null;
}

/** The oldest day with a workout, or null. Paging back stops at its week. */
export function oldestDay<T>(days: Map<string, T[]>): string | null {
  let oldest: string | null = null;
  for (const key of days.keys()) if (!oldest || key < oldest) oldest = key;
  return oldest;
}

/** The furthest week the strip can page back to: the week of the oldest workout, at least last week. */
export function earliestOffset<T>(days: Map<string, T[]>, today: string): number {
  const oldest = oldestDay(days);
  if (!oldest) return -1;
  const weeks = Math.floor(daysFrom(weekStart(today), weekStart(oldest)) / 7);
  return Math.min(-1, weeks);
}

/** "2 workouts this week", "1 workout last week", "No workouts that week". */
export function weekCountText(count: number, offset: number): string {
  if (offset > 0) return 'Tap a day to plan it';
  const when = offset === 0 ? 'this week' : offset === -1 ? 'last week' : 'that week';
  if (count === 0) return `No workouts ${when}`;
  return `${count} ${count === 1 ? 'workout' : 'workouts'} ${when}`;
}

/**
 * The longest run of days in a row with no workout among `keys`, counting only days up to today. Days before the
 * first workout in the period count too, so a quiet stretch at the start shows.
 */
export function longestGap<T>(days: Map<string, T[]>, keys: string[], today: string): number {
  let longest = 0;
  let run = 0;
  for (const key of keys) {
    if (daysFrom(key, today) < 0) break;
    if (days.has(key)) run = 0;
    else {
      run += 1;
      longest = Math.max(longest, run);
    }
  }
  return longest;
}

/** One set as the history keeps it. Weights are in the person's unit. */
export type DaySet = { weight: number; reps: number; done: boolean; half?: boolean; minutes?: number };

function amount(value: number): string {
  return (Math.round(value * 10) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 });
}

/**
 * One exercise's line under a day: "3 x 5 · 245 lb" when every set was the same, "3 x 8 · bodyweight" with no
 * weight, "45 min" for an exercise logged by time (GYM-471), else "5 sets · top 165 lb x 6". Only checked sets count; a half set counts as half.
 */
export function setsLine(sets: DaySet[], units: 'lb' | 'kg'): string {
  const done = sets.filter((set) => set.done);
  if (done.length === 0) return areTimes(sets) ? 'No time logged' : 'No sets checked';
  if (done.some((set) => set.minutes !== undefined)) {
    const others = done.filter((set) => set.minutes === undefined);
    return `${timeText(minutesIn(done))}${others.length > 0 ? `, ${setsLine(others, units)}` : ''}`;
  }
  const count = done.reduce((sum, set) => sum + (set.half ? 0.5 : 1), 0);
  const same = done.every((set) => set.weight === done[0].weight && set.reps === done[0].reps);
  if (same) {
    const weight = done[0].weight > 0 ? `${amount(done[0].weight)} ${units}` : 'bodyweight';
    return `${amount(count)} x ${amount(done[0].reps)} · ${weight}`;
  }
  const top = done.reduce((best, set) => (set.weight > best.weight || (set.weight === best.weight && set.reps > best.reps) ? set : best));
  const weight = top.weight > 0 ? `${amount(top.weight)} ${units}` : 'bodyweight';
  return `${amount(count)} sets · top ${weight} x ${amount(top.reps)}`;
}

/** Weight moved by checked sets: weight times reps, added up. */
export function movedBy(sets: DaySet[]): number {
  return sets.filter((set) => set.done).reduce((sum, set) => sum + set.weight * set.reps, 0);
}

/** "8,430 lb moved". */
export function movedText(value: number, units: 'lb' | 'kg'): string {
  return `${amount(value)} ${units} moved`;
}

/** "Friday, December 11", the day's workout title on Home (GYM-280), with the year when it is not this year's. */
export function fullDay(key: string, today?: string): string {
  const { y, m, d } = parts(key);
  const year = today && parts(today).y !== y ? `, ${y}` : '';
  return `${WEEKDAYS[weekday(key)]}, ${MONTHS_LONG[m]} ${d}${year}`;
}

/** The two day cards under the week strip, left to right: yesterday, then today (GYM-280, GYM-340). */
export function lastTwoDays(today: string): [string, string] {
  return [addDays(today, -1), today];
}

/** "Yesterday" or "Today": how the two day cards are named under the week strip (GYM-280, GYM-340). */
export function recentDayName(key: string, today: string): string {
  return key === today ? 'Today' : daysFrom(key, today) === 1 ? 'Yesterday' : WEEKDAYS[weekday(key)];
}

/** Today and days still to come can have a workout planned on them (GYM-280). */
export function canPlan(key: string, today: string): boolean {
  return daysFrom(key, today) <= 0;
}

/** Adds a muscle group to a day's plan, or takes it off, keeping the order of the nine groups (GYM-280). */
export function togglePlanned(groups: string[], group: string, order: readonly string[]): string[] {
  const next = groups.includes(group) ? groups.filter((item) => item !== group) : [...groups, group];
  return order.filter((item) => next.includes(item));
}

/**
 * Which day of a week the strip shows: the day tapped when it is in that week, else today when the week holds it,
 * else the newest day trained in that week, else its last day gone by, else its first day.
 * Today comes before the newest trained day, so Home opens on today and not on yesterday (GYM-280).
 */
export function selectedDay<T>(days: Map<string, T[]>, keys: string[], today: string, picked: string | null): string {
  if (picked && keys.includes(picked)) return picked;
  if (keys.includes(today)) return today;
  const goneBy = keys.filter((key) => daysFrom(key, today) >= 0);
  return newestTrained(days, keys, today) ?? goneBy[goneBy.length - 1] ?? keys[0];
}

/** How many weeks ahead the week strip pages, so the next days can be planned (GYM-280). */
export const planAheadWeeks = 1;

/** Which week a day is in, counted from this week: 0 this week, -1 last week, 1 next week (GYM-280). */
export function weekOffsetOf(key: string, today: string): number {
  return Math.round(daysFrom(weekStart(today), weekStart(key)) / 7);
}
