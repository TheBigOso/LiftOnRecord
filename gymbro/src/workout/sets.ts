/**
 * The rules for set rows on the Workout screen (GYM-88, GYM-91, GYM-138, GYM-55, GYM-90).
 * Pure functions only: the screen reads and writes the rows through src/state/today-workout.ts.
 */

import type { PlannedSet } from '@/state/today-workout';

import { normalizeDecimal } from '../numbers/trusted';

/** Up to 20 sets per exercise (GYM-915; was 10). */
export const maxSets = 20;
export const maxReps = 999;
export const maxWeight = { lb: 9999, kg: 4500 } as const;
export const weightStep = { lb: 5, kg: 2.5 } as const;

/** The count of sets as a number: 4 full rows and a half row is 4.5. */
export function setCount(rows: PlannedSet[]): number {
  const half = rows.length > 0 && rows[rows.length - 1].half;
  return half ? rows.length - 0.5 : rows.length;
}

/** "4.5" or "4". */
export function countText(rows: PlannedSet[]): string {
  return String(setCount(rows));
}

/** One decimal at most, and no trailing ".0". */
export function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function formatNumber(value: number): string {
  const rounded = round1(value);
  return rounded.toLocaleString('en-US', { maximumFractionDigits: 1 });
}

/**
 * One fewer set: removes the last full row and keeps a typed half row (GYM-138).
 * Returns the new rows and the removed row, or null when it cannot go lower (1 set, or 1.5 sets).
 */
export function removeOne(rows: PlannedSet[]): { rows: PlannedSet[]; removed: PlannedSet; index: number } | null {
  const half = rows.length > 0 && rows[rows.length - 1].half;
  const full = half ? rows.length - 1 : rows.length;
  if (full <= 1) return null;
  const index = full - 1;
  return { rows: [...rows.slice(0, index), ...rows.slice(index + 1)], removed: rows[index], index };
}

/**
 * One more set: adds a full row before a typed half row (GYM-138). A removed set comes back exactly
 * as it was (GYM-91); a new set starts like the last full set. Null when 20 (maxSets) would be passed.
 */
export function addOne(rows: PlannedSet[], comeBack?: PlannedSet): { rows: PlannedSet[]; index: number } | null {
  if (setCount(rows) + 1 > maxSets) return null;
  const half = rows.length > 0 && rows[rows.length - 1].half;
  const full = half ? rows.length - 1 : rows.length;
  const last = rows[full - 1] ?? rows[rows.length - 1] ?? { weight: 0, reps: 10, done: false };
  const added: PlannedSet = comeBack ? { ...comeBack, half: undefined } : { weight: last.weight, reps: last.reps, done: false };
  return { rows: [...rows.slice(0, full), added, ...rows.slice(full)], index: full };
}

/** What the count of sets box accepts: a whole number or a half, 1 to 20 (GYM-138, GYM-915). */
export function parseCount(typed: string): { value: number } | { error: string } | null {
  const clean = normalizeDecimal(typed);
  if (clean === '' || clean === '.') return null;
  if (!/^\d{1,2}(\.\d)?$/.test(clean)) return { error: 'Sets can be a whole number or a half.' };
  const value = Number(clean);
  if (!Number.isInteger(value * 2)) return { error: 'Sets can be a whole number or a half.' };
  if (value < 1) return { error: 'The fewest is 1 set.' };
  if (value > maxSets) return { error: `The most is ${maxSets} sets.` };
  return { value };
}

/** Rows for a typed count: rows are kept, extra rows start like the last full row, the last row is the half set. */
export function rowsForCount(rows: PlannedSet[], count: number): PlannedSet[] {
  const whole = Math.floor(count);
  const wantHalf = count > whole;
  const full = rows.filter((row) => !row.half);
  const template = full[full.length - 1] ?? rows[rows.length - 1] ?? { weight: 0, reps: 10, done: false };
  const next: PlannedSet[] = [];
  for (let i = 0; i < whole; i += 1) next.push(full[i] ? { ...full[i], half: undefined } : { weight: template.weight, reps: template.reps, done: false });
  if (wantHalf) {
    const oldHalf = rows.find((row) => row.half);
    next.push(oldHalf ? { ...oldHalf } : { weight: template.weight, reps: template.reps, done: false, half: true });
  }
  return next;
}

/**
 * Rows for a typed count (GYM-138). Fewer full rows hand back the removed ones, and more full rows take a set from
 * takeBack before starting a new one copied from the last full set. The Workout screen passes no takeBack and
 * forgets the removed rows (Ryan, 2026-12-07). Only the last row can be the half set.
 */
export function resizeRows(
  rows: PlannedSet[],
  count: number,
  takeBack: () => PlannedSet | undefined
): { rows: PlannedSet[]; removed: PlannedSet[] } {
  const whole = Math.floor(count);
  const wantHalf = count > whole;
  const full = rows.filter((row) => !row.half);
  const oldHalf = rows.find((row) => row.half);
  const removed: PlannedSet[] = [];
  let next = full.slice(0, whole);
  if (full.length > whole) removed.push(...full.slice(whole).reverse());
  while (next.length < whole) {
    const back = takeBack();
    const template = next[next.length - 1] ?? full[0] ?? oldHalf ?? { weight: 0, reps: 10, done: false };
    next = [...next, back ? { ...back, half: undefined } : { weight: template.weight, reps: template.reps, done: false }];
  }
  if (wantHalf) {
    const template = next[next.length - 1] ?? { weight: 0, reps: 10, done: false };
    next.push(oldHalf ? { ...oldHalf } : { weight: template.weight, reps: template.reps, done: false, half: true });
  }
  return { rows: next, removed };
}

/** Plus and minus on the weight: 5 lb or 2.5 kg, the typed decimal stays, inside 0 and the most (GYM-138). */
export function stepWeight(weight: number, units: 'lb' | 'kg', direction: 1 | -1): number {
  const next = round1(weight + direction * weightStep[units]);
  return Math.min(maxWeight[units], Math.max(0, next));
}

/** Plus and minus on reps: by 1, the typed decimal stays, inside 1 and 999. */
export function stepReps(reps: number, direction: 1 | -1): number {
  const next = round1(reps + direction);
  return Math.min(maxReps, Math.max(1, next));
}

/** What the box says to letters, a minus sign or anything else that is not a number (validation, 2026-12-12). */
export const numbersOnly = 'Numbers only';

/** A real number with more than one digit after the point ("60.123"): the one case where the decimal sentence fits. */
function tooManyDecimals(clean: string): boolean {
  return /^\d*\.\d{2,}$/.test(clean);
}

/**
 * A typed weight: one decimal digit, 0 to the most. An empty box or a lone point keeps the old number.
 * A decimal comma counts as the point ("62,5" is 62.5, not 625); a thousands comma ("1,000") is dropped (GYM-917).
 */
export function parseWeight(typed: string, units: 'lb' | 'kg'): { value: number } | { error: string } | null {
  const clean = normalizeDecimal(typed);
  if (clean === '' || clean === '.') return null;
  if (!/^\d*(\.\d)?$/.test(clean)) return { error: tooManyDecimals(clean) ? 'Weight can have one decimal digit.' : numbersOnly };
  const value = Number(clean);
  if (value > maxWeight[units]) return { error: `The most is ${formatNumber(maxWeight[units])} ${units}` };
  return { value: round1(value) };
}

/** A typed reps number: one decimal digit, 1 to 999. */
export function parseReps(typed: string): { value: number } | { error: string } | null {
  const clean = normalizeDecimal(typed);
  if (clean === '' || clean === '.') return null;
  if (!/^\d*(\.\d)?$/.test(clean)) return { error: tooManyDecimals(clean) ? 'Reps can have one decimal digit.' : numbersOnly };
  const value = Number(clean);
  if (value > maxReps) return { error: `The most is ${maxReps} reps` };
  if (value < 1) return { error: 'The fewest is 1 rep' };
  return { value: round1(value) };
}

/** The first set not checked off, which is "up next" (GYM-88). -1 when all are done. */
export function upNextIndex(rows: PlannedSet[]): number {
  return rows.findIndex((row) => !row.done);
}

/** Converts a stand-in history weight in kilograms to the person's unit, on the plates (5 lb or 2.5 kg). */
export function fromKg(kg: number, units: 'lb' | 'kg'): number {
  if (units === 'kg') return round1(Math.round(kg / 2.5) * 2.5);
  return Math.round((kg * 2.20462) / 5) * 5;
}

/** Epley estimate of the one-rep max. */
export function oneRepMax(weight: number, reps: number): number {
  if (weight <= 0) return 0;
  return Math.round(weight * (1 + reps / 30));
}
