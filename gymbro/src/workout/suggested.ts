/**
 * The suggested weight and reps for each set (GYM-282, #972). Ryan, 2026-12-11, on the Workout screen: "Can we put
 * like a suggested weight and a suggested reps. We have reps of 10, but let's do weight."
 *
 * Reps come from today's plan for the exercise (the standard sets and reps, or last time's when "Use what I did
 * last time" is on). The weight comes only from the person's own last time for that exercise, in today's units.
 * With no last time there is no weight to suggest, so it shows a dash: never a made-up number. A rule for a
 * starting weight with no history is an open point for Ryan (see the ticket).
 * Pure functions only, so scripts/check-stats-server.py can test them.
 */

import type { LastSet } from './last-sets';

export type Suggestion = { weight: number | null; reps: number };

/**
 * One suggestion per row. Rows past the plan (a set added today) take the plan's last set. With last time known
 * set by set, each set's weight is that same set's last time (GYM-916); a set past last time's sets takes last
 * time's last set.
 */
export function suggestedSets(plan: { reps: number }[], rowCount: number, last?: { weight: number; perSet?: LastSet[] }): Suggestion[] {
  const fallback = plan.length > 0 ? plan[plan.length - 1].reps : 0;
  const perSet = last?.perSet ?? [];
  return Array.from({ length: rowCount }, (_, index) => ({
    weight: last ? (perSet[index] ?? perSet[perSet.length - 1])?.weight ?? last.weight : null,
    reps: plan[index]?.reps ?? fallback,
  }));
}

function number(value: number): string {
  return (Math.round(value * 10) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 });
}

/** "135 lb", "Bodyweight" (last time was at bodyweight) or "–" (no last time). */
export function suggestedWeightText(suggestion: Suggestion, units: 'lb' | 'kg'): string {
  if (suggestion.weight === null) return '–';
  return suggestion.weight > 0 ? `${number(suggestion.weight)} ${units}` : 'Bodyweight';
}

/** "10 reps". */
export function suggestedRepsText(suggestion: Suggestion): string {
  return `${number(suggestion.reps)} ${suggestion.reps === 1 ? 'rep' : 'reps'}`;
}

/** For screen readers: "Suggested: 135 lb, 10 reps" or "Suggested: no weight yet, 10 reps". */
export function suggestedLabel(suggestion: Suggestion, units: 'lb' | 'kg'): string {
  const weight = suggestion.weight === null ? 'no weight yet' : suggestedWeightText(suggestion, units);
  return `Suggested: ${weight}, ${suggestedRepsText(suggestion)}`;
}
