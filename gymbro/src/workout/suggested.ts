/**
 * The suggested weight and reps for each set (GYM-282, #972). Ryan, 2026-12-11, on the Workout screen: "Can we put
 * like a suggested weight and a suggested reps. We have reps of 10, but let's do weight."
 *
 * The suggestion is the person's goal and style (Workout settings) worked out against their own last time:
 * - Reps per set come from the standard the style writes (GYM-183, GYM-09): the per-set reps of a pyramid style
 *   (10, 8, 6, 4, 2 or 2, 4, 6, 8, 10) or the standard reps repeated. Each set gets its own reps, so a pyramid
 *   or 5x5 never puts the first set's reps on every set. Rows past the style's sets (a set added today) take the
 *   style's last set.
 * - The weight is worked out from the person's own last time for that exercise: their estimated one-rep max
 *   (Epley, the same formula as Stats), then the weight they could lift for that set's reps, then the goal's
 *   effort share (see `effort` in workout-settings/options.ts). So the weight changes with the goal and with the
 *   style's reps, and each set of a pyramid gets its own weight. It is rounded to the plates of the person's unit
 *   (5 lb or 2.5 kg).
 * - With no last time there is no weight to suggest, so it says "No weight yet": never a made-up number. A rule
 *   for a starting weight with no history is an open point for Ryan (see the ticket and docs/changes/GYM-282.1.md).
 * - Last time at bodyweight stays bodyweight: there is no weight to work from.
 *
 * The suggestion never follows the row's own numbers or "Use what I did last time": the rows are what the set is
 * set to, the suggestion is what the goal and style say, so the screen says each thing once.
 * Pure functions only, so scripts/check-stats-server.py can test them. The relative import keeps it that way
 * (that script does not map the `@/` alias).
 */

import { goalFor, type GoalKey } from '../workout-settings/options';

export type Suggestion = { weight: number | null; reps: number };

/** What the goal and style say, from Workout settings and today's standard. */
export type SuggestionPlan = {
  /** Reps for each set, in order. Its length is the style's count of sets. */
  repsPerSet: number[];
  /** The goal's share of what the person could lift for those reps. */
  effort: number;
  units: 'lb' | 'kg';
};

/** The plates and the top weight of the set editor (./sets.ts), kept here so this file stays on its own. */
const plate = { lb: 5, kg: 2.5 } as const;
const most = { lb: 9999, kg: 4500 } as const;

/** The goal and the standard the style wrote (state/today-workout.ts) as one plan. */
export function suggestionPlan(
  workout: { standardSets: number; standardReps: number; standardRepsPerSet?: number[]; units: 'lb' | 'kg' },
  goal: GoalKey
): SuggestionPlan {
  const perSet = workout.standardRepsPerSet;
  const count = Math.max(1, Math.ceil(perSet?.length ?? workout.standardSets));
  const repsPerSet = Array.from({ length: count }, (_, index) => perSet?.[index] ?? workout.standardReps);
  return { repsPerSet, effort: goalFor(goal).effort, units: workout.units };
}

/** Rounded to the plates of the unit, never under one plate and never over the top weight. */
function onPlates(weight: number, units: 'lb' | 'kg'): number {
  const step = plate[units];
  return Math.min(most[units], Math.max(step, Math.round(weight / step) * step));
}

/**
 * The weight for one set: last time's estimated one-rep max (Epley), brought down to this set's reps, times the
 * goal's effort. No last time means no weight; last time at bodyweight stays bodyweight.
 */
function weightFor(reps: number, effort: number, units: 'lb' | 'kg', last?: { weight: number; reps: number }): number | null {
  if (!last) return null;
  if (last.weight <= 0) return 0;
  const oneRepMax = last.weight * (1 + Math.max(1, last.reps) / 30);
  const able = oneRepMax / (1 + Math.max(1, reps) / 30);
  return onPlates(able * effort, units);
}

/** One suggestion per row. Rows past the style's sets (a set added today) take the style's last set. */
export function suggestedSets(plan: SuggestionPlan, rowCount: number, last?: { weight: number; reps: number }): Suggestion[] {
  const fallback = plan.repsPerSet.length > 0 ? plan.repsPerSet[plan.repsPerSet.length - 1] : 0;
  return Array.from({ length: rowCount }, (_, index) => {
    const reps = plan.repsPerSet[index] ?? fallback;
    return { weight: weightFor(reps, plan.effort, plan.units, last), reps };
  });
}

function number(value: number): string {
  return (Math.round(value * 10) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 });
}

/** "135 lb", "Bodyweight" (last time was at bodyweight) or "No weight yet" (no last time). */
export function suggestedWeightText(suggestion: Suggestion, units: 'lb' | 'kg'): string {
  if (suggestion.weight === null) return 'No weight yet';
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

/**
 * The line under a set's own numbers (GYM-282.1): last time's numbers once. With the row still on last time's
 * numbers it says so in words instead of repeating them, so one number never fills three lines.
 */
export function lastTimeText(
  row: { weight: number; reps: number },
  units: 'lb' | 'kg',
  last?: { weight: number; reps: number }
): string {
  if (!last) return 'Not done before';
  if (last.weight === row.weight && last.reps === row.reps) return 'Same as last time';
  const weight = last.weight > 0 ? `${number(last.weight)} ${units}` : 'bodyweight';
  return `Last time: ${weight} × ${number(last.reps)}`;
}
