/**
 * Words for the record message on the Workout screen (GYM-203, GYM-226). No imports, so the node unit test
 * (records-text.test.ts) runs it as is.
 */

/** One record a checked set beats: a set_records row (migration 2040) as the training adapter returns it. */
export type BeatenRecord = { kind: string; scope: string; value: number; previousBest: number | null; unit: 'lb' | 'kg' };

const scopeOrder: Record<string, number> = { world: 0, best_ever: 1, '90_days': 2, best_90_days: 2 };
const kindOrder: Record<string, number> = { heaviest: 1, heaviest_for_reps: 2, most_volume: 3 };

/** Biggest first, as GYM-203 says: world, then best ever, then 90 days; within one level heaviest, for the reps, most in one set. */
export function biggestFirst(records: BeatenRecord[]): BeatenRecord[] {
  return [...records].sort((a, b) => (scopeOrder[a.scope] ?? 9) - (scopeOrder[b.scope] ?? 9) || (kindOrder[a.kind] ?? 9) - (kindOrder[b.kind] ?? 9));
}

function amount(value: number, unit: 'lb' | 'kg'): string {
  const rounded = Math.round(value * 10) / 10;
  return `${rounded.toLocaleString('en-US', { maximumFractionDigits: 1 })} ${unit}`;
}

function level(scope: string): string {
  return scope === '90_days' || scope === 'best_90_days' ? 'New 90 day record' : 'New record for you';
}

function what(kind: string): string {
  if (kind === 'heaviest_for_reps') return 'heaviest weight for these reps';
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
