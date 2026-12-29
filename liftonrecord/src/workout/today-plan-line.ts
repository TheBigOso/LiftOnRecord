/** Today's muscle groups in one line for the Exercise page's top bar (GYM-281, #971). Relative imports: unit tests compile this file. */

import { allCategories, joinGroups } from '../home/groups';

/**
 * "Chest and Back": the muscle groups picked for today, in the order of the Home tiles. When none were picked
 * (exercises opened straight from a list or a shared workout), the groups of today's exercises stand in.
 */
export function todayPlanLine(selected: string[], exerciseGroups: (string | undefined)[]): string {
  const from = selected.length > 0 ? selected : exerciseGroups.filter((group): group is string => Boolean(group));
  const known: readonly string[] = allCategories;
  const unique = [...new Set(from)];
  const ordered = [...known.filter((group) => unique.includes(group)), ...unique.filter((group) => !known.includes(group))];
  return joinGroups(ordered);
}
