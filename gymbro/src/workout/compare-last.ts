/**
 * "Compared with last time" (GYM-226, GYM-61, GYM-10): each checked set of a workout next to the same set (same set
 * number) the last time the exercise was done. With the server on, the rows come from compare_with_last (migration
 * 2040) through the training adapter's compareWithLast; with the switch off, or when the server's copy does not yet
 * hold every checked set (no signal, or the set is still waiting to sync), the same rows are made from the copy on
 * the device by deviceRows, so the line never waits for the server and matches it after the next sync.
 * No imports, so the node unit test (compare-last.test.ts) runs it as is.
 */

export type Unit = 'lb' | 'kg';

/** One compare_with_last row as the training adapter returns it (src/sync/domain.ts compareFromRows). */
export type CompareRow = {
  exerciseId: string;
  setNumber: number;
  weight: number;
  unit: Unit;
  reps: number;
  /** The workout the exercise was last done in, or null the first time. Optional: older rows did not carry it. */
  lastSessionId?: string | null;
  /** The same set number last time, or null when there was none. */
  prev: { sessionId: string; weight: number; unit: Unit; reps: number } | null;
};

/** A set as the device keeps it, weights in the person's unit. */
export type DeviceSet = { weight: number; reps: number; done: boolean };

const KG_TO_LB = 2.20462;

/** Weights keep their own unit and are converted only for showing, to one decimal (GYM-202). */
export function toUnit(weight: number, from: Unit, to: Unit): number {
  if (from === to) return weight;
  const value = from === 'kg' ? weight * KG_TO_LB : weight / KG_TO_LB;
  return Math.round(value * 10) / 10;
}

/**
 * The rows compare_with_last would give for one exercise, made on the device: every checked set today (numbered by
 * its row, from 1) next to the set with the same number last time. `before` is last time's sets of the exercise
 * (undefined the first time); only its checked sets count, as on the server.
 */
export function deviceRows(exerciseId: string, now: readonly DeviceSet[], before: readonly DeviceSet[] | undefined, units: Unit): CompareRow[] {
  const lastSessionId = before ? 'device' : null;
  const rows: CompareRow[] = [];
  now.forEach((set, index) => {
    if (!set.done) return;
    const then = before?.[index];
    rows.push({
      exerciseId,
      setNumber: index + 1,
      weight: set.weight,
      unit: units,
      reps: set.reps,
      lastSessionId,
      prev: then && then.done ? { sessionId: 'device', weight: then.weight, unit: units, reps: then.reps } : null,
    });
  });
  return rows;
}

/** The checked set numbers (from 1) of a list of sets. */
export function checkedNumbers(sets: readonly DeviceSet[]): number[] {
  return sets.flatMap((set, index) => (set.done ? [index + 1] : []));
}

/**
 * True when the server's rows hold exactly the checked sets of the exercise on the device, so they can be shown. Any
 * difference (a set checked with no signal, one unchecked since, one still waiting to sync) keeps the device copy.
 */
export function covers(rows: readonly CompareRow[], exerciseId: string, checked: readonly number[]): boolean {
  if (checked.length === 0) return false;
  const numbers = rows
    .filter((row) => row.exerciseId === exerciseId)
    .map((row) => row.setNumber)
    .sort((a, b) => a - b);
  const want = [...checked].sort((a, b) => a - b);
  return numbers.length === want.length && numbers.every((n, i) => n === want[i]);
}

export type Comparison =
  /** Never done before this workout: no comparison. */
  | { kind: 'first' }
  /** Done before, but none of today's set numbers was done last time (today has more sets). */
  | { kind: 'no-match' }
  /** Weight moved (weight times reps) set for set, or reps when every matched set is bodyweight. */
  | { kind: 'change'; by: 'weight' | 'reps'; change: number };

/** Today against last time, set for set, in the person's unit. Null when the exercise has no checked set. */
export function compare(rows: readonly CompareRow[], exerciseId: string, units: Unit): Comparison | null {
  const mine = rows.filter((row) => row.exerciseId === exerciseId);
  if (mine.length === 0) return null;
  const matched = mine.filter((row) => row.prev !== null);
  if (matched.length === 0) {
    const doneBefore = mine.some((row) => row.lastSessionId != null);
    return doneBefore ? { kind: 'no-match' } : { kind: 'first' };
  }
  let nowMoved = 0;
  let thenMoved = 0;
  let nowReps = 0;
  let thenReps = 0;
  for (const row of matched) {
    const prev = row.prev!;
    nowMoved += toUnit(row.weight, row.unit, units) * row.reps;
    thenMoved += toUnit(prev.weight, prev.unit, units) * prev.reps;
    nowReps += row.reps;
    thenReps += prev.reps;
  }
  if (nowMoved === 0 && thenMoved === 0) return { kind: 'change', by: 'reps', change: nowReps - thenReps };
  return { kind: 'change', by: 'weight', change: nowMoved - thenMoved };
}

function numberText(value: number): string {
  return (Math.round(value * 10) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 });
}

/** The Stats cell, in the same words as its stand-in: "+120 lb vs last time", "Same as last time", "First time". */
export function cellText(comparison: Comparison | null, units: Unit): string {
  if (!comparison || comparison.kind === 'first') return 'First time';
  if (comparison.kind === 'no-match') return 'More sets than last time';
  const { by, change } = comparison;
  if (Math.abs(change) < 0.05) return 'Same as last time';
  const size = numberText(Math.abs(change));
  return `${change > 0 ? '+' : '-'}${size} ${by === 'reps' ? 'reps' : units} vs last time`;
}

/**
 * The line on the Workout screen (in Your stats), or null when there is nothing to compare (no checked set, or the
 * first time doing the exercise). "Compared with last time: 40 lb more weight moved, set for set."
 */
export function workoutLine(comparison: Comparison | null, units: Unit): string | null {
  if (!comparison || comparison.kind === 'first') return null;
  if (comparison.kind === 'no-match') return 'Compared with last time: you are past the sets you did last time.';
  const { by, change } = comparison;
  if (Math.abs(change) < 0.05) return `Compared with last time: the same ${by === 'reps' ? 'reps' : 'weight moved'}, set for set.`;
  const size = Math.abs(change);
  const amount = by === 'reps' ? `${numberText(size)} ${size === 1 ? 'rep' : 'reps'}` : `${numberText(size)} ${units}`;
  const what = by === 'reps' ? '' : ' weight moved';
  return `Compared with last time: ${amount} ${change > 0 ? 'more' : 'less'}${what}, set for set.`;
}

/** Last time's numbers for one set number, or undefined when the rows have none for it. */
export function prevFor(rows: readonly CompareRow[], exerciseId: string, setNumber: number, units: Unit): { weight: number; reps: number } | null | undefined {
  const row = rows.find((r) => r.exerciseId === exerciseId && r.setNumber === setNumber);
  if (!row) return undefined;
  return row.prev ? { weight: toUnit(row.prev.weight, row.prev.unit, units), reps: row.prev.reps } : null;
}

/** A finished or past workout as the Stats page lists it (src/stats/data.ts allWorkouts), weights in the person's unit. */
export type PastWorkoutSets = { daysAgo: number; finishedAt?: number; exercises: readonly { id: string; sets: readonly DeviceSet[] }[] };

/**
 * Last time's sets of an exercise for the workout in progress: the newest listed workout that has a checked set of
 * it (fewest days ago; of today's, the one finished last). Undefined the first time.
 */
export function lastTimeSets(workouts: readonly PastWorkoutSets[], id: string): DeviceSet[] | undefined {
  const sorted = [...workouts].sort((a, b) => a.daysAgo - b.daysAgo || (b.finishedAt ?? 0) - (a.finishedAt ?? 0));
  for (const workout of sorted) {
    const found = workout.exercises.find((exercise) => exercise.id === id && exercise.sets.some((set) => set.done));
    if (found) return [...found.sets];
  }
  return undefined;
}

/** Last time as the history keeps it (sets, reps, one weight; 2.5 sets ends on a half set): one row per set. */
export function historySets(last: { sets: number; reps: number; weight: number }): DeviceSet[] {
  return Array.from({ length: Math.max(0, Math.ceil(last.sets)) }, () => ({ weight: last.weight, reps: last.reps, done: true }));
}
