/**
 * The number rules of Your workout (GYM-90, GYM-89, GYM-137, GYM-138), kept apart from the screen so they are easy to check.
 * Plus and minus move by whole numbers and never touch a typed decimal digit (the 2.5 kg step is the one exception).
 * Decimals are typed only: one digit after the point.
 */

import { entryWeight, type HistoryEntry } from '@/home/history';
import type { LastNumbers, PlannedSet, TodayWorkout } from '@/state/today-workout';
import { lastRowsOf, perSetIn } from '@/workout/last-sets';

export type Units = TodayWorkout['units'];

export const limits = {
  minSets: 1,
  /** Sets of one exercise (GYM-915: up to 20, was 10). */
  maxSets: 20,
  /** The standard sets of Workout settings stay 1 to 10 (workout_settings.standard_sets, migration 1060). */
  maxStandardSets: 10,
  minReps: 1,
  maxReps: 999,
  minStandardReps: 1,
  /** Standard reps, typed or by plus and minus: whole numbers 1 to 100 (Ryan, 2026-12-08). */
  maxStandardReps: 100,
  /**
   * The top weights decided for the Workout screen (GYM-137). Ryan has not said whether they apply on
   * Your workout too; the safe choice is the same limits here.
   */
  maxWeight: { lb: 9999, kg: 4500 } as Record<Units, number>,
};

/** Plus and minus on a weight: 5 lb, or 2.5 kg to match gym plates (GYM-138). */
export function weightStep(units: Units): number {
  return units === 'kg' ? 2.5 : 5;
}

/** Rounds away floating point noise to one decimal. */
export function tidy(value: number): number {
  return Math.round(value * 10) / 10;
}

/** 50, not 50.0; 47.5; 9,999 (GYM-138, GYM-137). */
export function show(value: number): string {
  return tidy(value).toLocaleString('en-US', { maximumFractionDigits: 1 });
}

/** The same number for a box being typed in: no thousands comma. */
export function raw(value: number): string {
  return String(tidy(value));
}

/**
 * What may be in a box while it is typed in: digits and one point with at most one digit after it.
 * A comma counts as the point. A second digit after the point is ignored.
 */
export function cleanTyping(text: string): string {
  const swapped = text.replace(/,/g, '.').replace(/[^0-9.]/g, '');
  const point = swapped.indexOf('.');
  if (point < 0) return swapped.slice(0, 6);
  const whole = swapped.slice(0, point).slice(0, 5);
  const after = swapped.slice(point + 1).replace(/\./g, '').slice(0, 1);
  return `${whole}.${after}`;
}

/** A typed number, or null for an empty box or a lone point (the old number then stays). */
export function readTyped(text: string): number | null {
  const clean = cleanTyping(text);
  if (!/^\d*\.?\d?$/.test(clean) || !/\d/.test(clean)) return null;
  return tidy(Number(clean));
}

export type Checked = { value: number } | { message: string };

export function checkWeight(value: number, units: Units): Checked {
  const most = limits.maxWeight[units];
  if (value > most) return { message: `The most is ${show(most)} ${units}.` };
  return { value };
}

export function checkReps(value: number): Checked {
  if (value > limits.maxReps) return { message: `The most is ${limits.maxReps} reps.` };
  if (value < limits.minReps) return { message: 'The least is 1 rep.' };
  return { value };
}

/** A count of sets is a whole number or ends in .5, from 1 to 20 (GYM-138, GYM-89, GYM-915). The standard passes its own top, 10. */
export function checkSets(value: number, max: number = limits.maxSets): Checked {
  if (Math.round(value * 2) !== value * 2) return { message: 'Sets can be a whole number or a half.' };
  if (value > max) return { message: `The most is ${max} sets.` };
  if (value < limits.minSets) return { message: 'The least is 1 set.' };
  return { value };
}

/** A typed standard reps number: whole, from 1 to 100 (Ryan, 2026-12-08). */
export function checkStandardReps(value: number): Checked {
  if (Math.round(value) !== value) return { message: 'Standard reps are a whole number.' };
  if (value > limits.maxStandardReps) return { message: `The most is ${limits.maxStandardReps} standard reps.` };
  if (value < limits.minStandardReps) return { message: 'The least is 1 standard rep.' };
  return { value };
}

/** Standard reps take whole numbers from 1 to 100, by plus and minus or typed (GYM-89, Ryan 2026-12-08). */
export function stepStandardReps(reps: number, by: 1 | -1): number {
  const next = reps + by;
  if (next < limits.minStandardReps || next > limits.maxStandardReps) return reps;
  return next;
}

/** Plus or minus on a weight. Weight stops at 0 and at the top limit. */
export function stepWeight(weight: number, by: 1 | -1, units: Units): number {
  const next = tidy(weight + by * weightStep(units));
  if (next < 0) return 0;
  return Math.min(next, limits.maxWeight[units]);
}

/** Plus or minus on reps. Reps never go under 1 (from 1.5 minus does nothing) or over 999. */
export function stepReps(reps: number, by: 1 | -1): number {
  const next = tidy(reps + by);
  if (next < limits.minReps) return reps;
  return Math.min(next, limits.maxReps);
}

/** Plus or minus on a count of sets: whole steps, a half stays, 1 to 20 (the standard passes 10). From 1.5 minus does nothing. */
export function stepSets(count: number, by: 1 | -1, max: number = limits.maxSets): number {
  const next = count + by;
  if (next < limits.minSets || next > max) return count;
  return next;
}

/** How many sets the rows make: 4 full rows and a half set row are 4.5. */
export function countOf(rows: PlannedSet[]): number {
  return rows.reduce((sum, row) => sum + (row.half ? 0.5 : 1), 0);
}

/**
 * Sets the number of rows to `count`. Full rows are added or removed just before the half set row,
 * which stays the last row (GYM-138 open point, the simple reading). A new row is a removed row coming back
 * with its numbers (`stash`, newest last), or a copy of the row before it.
 */
export function resize(rows: PlannedSet[], count: number, stash: PlannedSet[]): { rows: PlannedSet[]; stash: PlannedSet[] } {
  let full = rows.filter((row) => !row.half);
  let half = rows.find((row) => row.half);
  const nextStash = [...stash];
  const wantFull = Math.floor(count);
  const wantHalf = count > wantFull;
  while (full.length > wantFull) {
    nextStash.push({ ...full[full.length - 1], done: false });
    full = full.slice(0, -1);
  }
  while (full.length < wantFull) {
    const back = nextStash.pop();
    const before = full[full.length - 1] ?? half ?? { weight: 0, reps: 10, done: false };
    full = [...full, back ? { ...back, half: undefined } : { weight: before.weight, reps: before.reps, done: false }];
  }
  if (wantHalf && !half) {
    const before = full[full.length - 1] ?? { weight: 0, reps: 10, done: false };
    half = { weight: before.weight, reps: before.reps, done: false, half: true };
  }
  if (!wantHalf) half = undefined;
  const cleaned = full.map(({ half: _drop, ...row }) => row);
  return { rows: half ? [...cleaned, half] : cleaned, stash: nextStash };
}

/** "5 sets: 40 x 10, 45 x 8, 50 x 8" (GYM-90). */
export function summary(rows: PlannedSet[]): string {
  const count = countOf(rows);
  const word = count === 1 ? 'set' : 'sets';
  return `${show(count)} ${word}: ${rows.map((row) => `${show(row.weight)} x ${show(row.reps)}`).join(', ')}`;
}

/**
 * Last time's numbers for an exercise in the person's unit. Stand-in: the history keeps one weight in kg
 * for every set; pounds are rounded to the nearest 5 lb. The server's per-set history (GYM-89.4) replaces it.
 */
export function lastTimeFor(history: HistoryEntry[], id: string, units: Units): LastNumbers | undefined {
  const entry = history.find((item) => item.id === id);
  if (!entry) return undefined;
  // Stand-in kg values stay as they were in kg; the server's exact weight is used when it is in the person's unit.
  const weight = units === 'kg' && entry.unit === undefined ? entry.kg : entryWeight(entry, units);
  // Every set in order when the history has them, so each set row starts at that set's numbers (GYM-916).
  const perSet = perSetIn(entry.perSet, units);
  return { sets: entry.sets, reps: entry.reps, weight, ...(perSet ? { perSet } : {}) };
}

/** The rows of last time, one per set, for the "Last time" line of each set row (set by set when known, GYM-916). */
export function lastRows(last: LastNumbers | undefined): { weight: number; reps: number }[] {
  return lastRowsOf(last).map((row) => ({ weight: row.weight, reps: row.reps }));
}

/**
 * "Set today's exercises to my standard" (GYM-89, GYM-183): the standard count of sets and the standard reps
 * (or per-set pyramid reps when active). Weights do not change; a new row takes the weight of the row before it.
 */
export function toStandard(rows: PlannedSet[], sets: number, reps: number, repsPerSet?: number[]): PlannedSet[] {
  return resize(rows, sets, []).rows.map((row, index) => ({ ...row, reps: repsPerSet?.[index] ?? reps }));
}
