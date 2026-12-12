/**
 * Words for the record message on the Workout screen (GYM-203, GYM-226). No imports, so the node unit test
 * (records-text.test.ts) runs it as is.
 */

/**
 * One record a checked set beats: a set_records row (migrations 2040 and 11915) as the training adapter returns it.
 * Four kinds (GYM-915): heaviest, most_reps_at_weight (its value is reps, unit 'reps'), best_one_rep_max, most_volume.
 * heaviest_for_reps is the older kind a server without migration 11915 still sends.
 */
export type BeatenRecord = { kind: string; scope: string; value: number; previousBest: number | null; unit: 'lb' | 'kg' | 'reps' };

const scopeOrder: Record<string, number> = { world: 0, best_ever: 1, '90_days': 2, best_90_days: 2 };
const kindOrder: Record<string, number> = { heaviest: 1, most_reps_at_weight: 2, heaviest_for_reps: 2, best_one_rep_max: 3, most_volume: 4 };

/**
 * Biggest first, as GYM-203 says: world, then best ever, then 90 days; within one level heaviest weight, most reps at
 * the weight, best estimated one-rep max, biggest set (GYM-915).
 */
export function biggestFirst(records: BeatenRecord[]): BeatenRecord[] {
  return [...records].sort((a, b) => (scopeOrder[a.scope] ?? 9) - (scopeOrder[b.scope] ?? 9) || (kindOrder[a.kind] ?? 9) - (kindOrder[b.kind] ?? 9));
}

function amount(value: number, unit: 'lb' | 'kg' | 'reps'): string {
  const rounded = Math.round(value * 10) / 10;
  const text = rounded.toLocaleString('en-US', { maximumFractionDigits: 1 });
  if (unit === 'reps') return `${text} ${rounded === 1 ? 'rep' : 'reps'}`;
  return `${text} ${unit}`;
}

function level(scope: string): string {
  return scope === '90_days' || scope === 'best_90_days' ? 'New 90 day record' : 'New record for you';
}

function what(kind: string): string {
  if (kind === 'heaviest_for_reps') return 'heaviest weight for these reps';
  if (kind === 'most_reps_at_weight') return 'most reps at this weight';
  if (kind === 'best_one_rep_max') return 'best estimated one-rep max';
  if (kind === 'most_volume') return 'most weight in one set';
  return 'heaviest weight';
}

/** "New record for you: heaviest weight, 225 lb (was 215 lb)." */
export function recordLine(record: BeatenRecord): string {
  const was = record.previousBest === null ? '' : ` (was ${amount(record.previousBest, record.unit)})`;
  return `${level(record.scope)}: ${what(record.kind)}, ${amount(record.value, record.unit)}${was}.`;
}

/** "Plus 1 more record", "Plus 3 more records", or '' when there is only one. */
export function moreLine(count: number): string {
  const more = count - 1;
  if (more <= 0) return '';
  return `Plus ${more} more ${more === 1 ? 'record' : 'records'}`;
}

/** A checked set done before the one just checked: earlier workouts, and earlier sets of this one (daysAgo 0). */
export type EarlierSet = { weight: number; reps: number; daysAgo: number };

/**
 * The records a set beats, worked out on the device the way set_records (migration 2040) does on the server: best
 * ever and the last 90 days; heaviest, heaviest for these reps and most weight in one set. A record needs an earlier
 * set to beat and must be strictly bigger, so a tie or a first time gives nothing. Bodyweight sets beat nothing.
 * Used by the test build's stand-in server (./server-stand-in.ts); weights are all in `unit`.
 */
export function recordsFromEarlier(set: { weight: number; reps: number }, earlier: readonly EarlierSet[], unit: 'lb' | 'kg'): BeatenRecord[] {
  if (!(set.weight > 0)) return [];
  const out: BeatenRecord[] = [];
  for (const [scope, within] of [
    ['best_ever', Infinity],
    ['90_days', 90],
  ] as const) {
    const pool = earlier.filter((e) => e.daysAgo <= within);
    const max = (values: number[]) => (values.length ? Math.max(...values) : null);
    const candidates: [string, number, number | null][] = [
      ['heaviest', set.weight, max(pool.map((e) => e.weight))],
      ['heaviest_for_reps', set.weight, max(pool.filter((e) => e.reps === set.reps).map((e) => e.weight))],
      ['most_volume', set.weight * set.reps, max(pool.map((e) => e.weight * e.reps))],
    ];
    for (const [kind, value, previous] of candidates) {
      if (previous !== null && value > previous) out.push({ kind, scope, value, previousBest: previous, unit });
    }
  }
  return out;
}
