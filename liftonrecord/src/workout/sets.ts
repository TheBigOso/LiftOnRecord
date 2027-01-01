/**
 * The rules for set rows on the Workout screen (GYM-88, GYM-91, GYM-138, GYM-55, GYM-90).
 * Pure functions only: the screen reads and writes the rows through src/state/today-workout.ts.
 */

import type { FinishedWorkout, LastTime, PlannedSet } from '@/state/today-workout';

import { normalizeDecimal } from '../numbers/trusted';

/** Sets of one exercise: up to 20, was 10 (Ryan, 2027-01-01, GYM-915). */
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
 * as it was (GYM-91); a new set starts like the last full set. Null when 20 would be passed.
 */
export function addOne(rows: PlannedSet[], comeBack?: PlannedSet): { rows: PlannedSet[]; index: number } | null {
  if (setCount(rows) + 1 > maxSets) return null;
  const half = rows.length > 0 && rows[rows.length - 1].half;
  const full = half ? rows.length - 1 : rows.length;
  const last = rows[full - 1] ?? rows[rows.length - 1] ?? { weight: 0, reps: 10, done: false };
  const added: PlannedSet = comeBack ? { ...comeBack, half: undefined } : { weight: last.weight, reps: last.reps, done: false };
  return { rows: [...rows.slice(0, full), added, ...rows.slice(full)], index: full };
}

/** A set taken away on its own, kept so Undo can put it back exactly as it was (Ryan, 2026-12-30, GYM-441). */
export type TakenAway = { row: PlannedSet; index: number };

/**
 * Takes away the set at `index`, wherever it is; the ones after it move up a number (GYM-441). Null when that would
 * leave less than 1 set.
 */
export function removeAt(rows: PlannedSet[], index: number): { rows: PlannedSet[]; taken: TakenAway } | null {
  const row = rows[index];
  if (!row) return null;
  const next = rows.filter((_, i) => i !== index);
  if (setCount(next) < 1) return null;
  return { rows: next, taken: { row, index } };
}

/** Undo for removeAt: the set goes back to its place, before a half set. Null when 20 would be passed. */
export function putBack(rows: PlannedSet[], { row, index }: TakenAway): { rows: PlannedSet[]; index: number } | null {
  if (setCount(rows) + (row.half ? 0.5 : 1) > maxSets) return null;
  const full = rows.filter((item) => !item.half).length;
  const at = row.half ? rows.length : Math.min(index, full);
  return { rows: [...rows.slice(0, at), row, ...rows.slice(at)], index: at };
}

/**
 * The newest finished workout with a checked set of this exercise, set by set (GYM-376), in `units`. Sets not checked
 * off never count (GYM-257).
 */
export function lastFinished(finished: FinishedWorkout[], id: string, units?: 'lb' | 'kg'): LastTime | undefined {
  let newest: { at: number; rows: PlannedSet[]; units?: 'lb' | 'kg' } | undefined;
  for (const workout of finished) {
    if (newest && workout.finishedAt <= newest.at) continue;
    const rows = workout.exercises.filter((item) => item.id === id).flatMap((item) => item.sets.filter((row) => row.done));
    if (rows.length > 0) newest = { at: workout.finishedAt, rows, units: workout.units };
  }
  if (!newest) return undefined;
  const from = newest.units ?? units;
  const rows = newest.rows.map(({ weight, reps, half, minutes }) => ({ weight: from && units ? changeUnit(weight, from, units) : weight, reps, ...(half ? { half } : {}), ...(minutes === undefined ? {} : { minutes }) }));
  const top = rows.reduce((a, b) => (b.weight > a.weight || (b.weight === a.weight && b.reps > a.reps) ? b : a));
  return { sets: rows.reduce((n, row) => n + (row.half ? 0.5 : 1), 0), reps: top.reps, weight: top.weight, rows };
}

/** A weight in the other unit, to one decimal, the most a weight box takes (GYM-202). */
export function changeUnit(weight: number, from: 'lb' | 'kg', to: 'lb' | 'kg'): number {
  if (from === to || weight === 0) return weight;
  return Math.round((from === 'kg' ? weight * 2.20462 : weight / 2.20462) * 10) / 10;
}

/**
 * With no last time to start from, the set just done fills in the sets after it: its weight plus one step (5 lb) and
 * the same reps (Ryan, 2026-12-26, GYM-376 and GYM-392). Only sets still at no weight, or still holding what the set
 * before it filled in; other sets were typed by hand and stay. An exercise done with no weight stays at no weight.
 * `keepReps` is for a style with its own reps on each set, like a pyramid: only the weight goes on.
 */
export function carryOn(rows: PlannedSet[], index: number, keepReps: boolean, units: 'lb' | 'kg'): PlannedSet[] {
  const onward = (weight: number) => (weight > 0 ? stepWeight(weight, units, 1) : 0);
  const done = rows[index];
  const before = rows[index - 1];
  // A loaded workout can also ask for different reps on each set.
  const rest = rows.slice(index + 1).filter((row) => !row.done);
  const ownReps = keepReps || rest.some((row) => row.weight === 0 && row.reps !== rest[0].reps);
  return rows.map((row, i) => {
    if (i <= index || row.done) return row;
    const same = before && row.weight === onward(before.weight) && (ownReps || row.reps === before.reps);
    if (row.weight !== 0 && !same) return row;
    return { ...row, weight: onward(done.weight), reps: ownReps ? row.reps : done.reps };
  });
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

/** A typed weight: one decimal digit, 0 to the most. An empty box or a lone point keeps the old number. "62,5" is 62.5 (GYM-917). */
export function parseWeight(typed: string, units: 'lb' | 'kg'): { value: number } | { error: string } | null {
  const clean = normalizeDecimal(typed);
  if (clean === '' || clean === '.') return null;
  // A minus number says why it was refused, instead of the decimal message (GYM-283 validation, problem 2).
  if (clean.startsWith('-')) return { error: 'Weight cannot be below zero.' };
  if (!/^\d*(\.\d)?$/.test(clean)) return { error: 'Weight can have one decimal digit.' };
  const value = Number(clean);
  if (value > maxWeight[units]) return { error: `The most is ${formatNumber(maxWeight[units])} ${units}` };
  return { value: round1(value) };
}

/** A typed reps number: one decimal digit, 1 to 999. */
export function parseReps(typed: string): { value: number } | { error: string } | null {
  const clean = normalizeDecimal(typed);
  if (clean === '' || clean === '.') return null;
  // A minus number says why it was refused, instead of the decimal message (GYM-283 validation, problem 2).
  if (clean.startsWith('-')) return { error: 'Reps cannot be below zero.' };
  if (!/^\d*(\.\d)?$/.test(clean)) return { error: 'Reps can have one decimal digit.' };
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
