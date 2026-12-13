/**
 * Last time's numbers set by set (GYM-916, #916, finishes GYM-89). Ryan approved on 2026-12-12: "Each set opens at
 * last time's weight and reps for that same set, with a 'Last time' line." Set 3 opens at last time's set 3, not
 * set 1.
 *
 * The server's history keeps every checked set (set_logs), so each set has its own last time. Older history lines
 * (the stand-in, or a line with no per-set numbers) keep one weight and reps for every set, as before.
 * Pure functions only, so scripts/check-last-sets.py can test them.
 */

export type Units = 'lb' | 'kg';

/** One set of last time, in the person's unit. 0 is bodyweight. */
export type LastSet = { weight: number; reps: number; half?: boolean };

/** Last time's numbers for an exercise: the summary (heaviest set) and, when known, every set in order. */
export type LastTime = { sets: number; reps: number; weight: number; perSet?: LastSet[] };

/** One set as the history keeps it: the weight as typed, with its unit. */
export type TypedSet = { weight: number; unit: Units; reps: number; half?: boolean };

/** A typed weight in the person's unit: as typed when the units match, else on the plates (5 lb or 2.5 kg). */
export function inUnits(weight: number, from: Units, to: Units): number {
  if (from === to) return weight;
  if (to === 'kg') return Math.round(Math.round((weight * 0.45359237) / 2.5) * 2.5 * 10) / 10;
  return Math.round((weight * 2.20462) / 5) * 5;
}

/** The history's typed sets in the person's unit. Undefined when there are none. */
export function perSetIn(sets: TypedSet[] | undefined, units: Units): LastSet[] | undefined {
  if (!sets || sets.length === 0) return undefined;
  return sets.map((set, index) => ({
    weight: inUnits(set.weight, set.unit, units),
    reps: set.reps,
    // Only the last row can be a half set (GYM-138).
    ...(set.half && index === sets.length - 1 ? { half: true } : {}),
  }));
}

/** Last time's sets, one per row: every set when known, else each set at the summary's weight and reps. */
export function lastRowsOf(last: LastTime | undefined): LastSet[] {
  if (!last) return [];
  if (last.perSet && last.perSet.length > 0) return last.perSet;
  const whole = Math.floor(last.sets);
  const rows: LastSet[] = Array.from({ length: whole }, () => ({ weight: last.weight, reps: last.reps }));
  if (last.sets > whole) rows.push({ weight: last.weight, reps: last.reps, half: true });
  return rows;
}

/** Last time's numbers for the set at `index` (from 0). Undefined when last time had fewer sets. */
export function lastForSet(last: LastTime | undefined, index: number): LastSet | undefined {
  return lastRowsOf(last)[index];
}

function number(value: number): string {
  return (Math.round(value * 10) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 });
}

/**
 * The "Last time" line under a set: "Last time: 145 lb × 8", "Last time: bodyweight × 15", "Last time: no set 5"
 * (last time had fewer sets) or "Not done before".
 */
export function lastLine(last: LastTime | undefined, index: number, units: Units): string {
  if (!last) return 'Not done before';
  const set = lastForSet(last, index);
  if (!set) return `Last time: no set ${index + 1}`;
  return `Last time: ${set.weight > 0 ? `${number(set.weight)} ${units}` : 'bodyweight'} × ${number(set.reps)}`;
}

/** The one-tap tick's label for screen readers: "Log set 2 at 135 lb × 8" (GYM-916). */
export function tickLabel(setName: string, weight: number, reps: number, units: Units): string {
  return `Log ${setName.toLowerCase()} at ${weight > 0 ? `${number(weight)} ${units}` : 'bodyweight'} × ${number(reps)}`;
}
