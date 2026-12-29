/**
 * Not trained lately (GYM-906, #906; with GYM-276 #966 folded in): the seven everyday muscle groups ranked by days
 * since each was last trained, longest gap first, groups never trained at the very top. Days are counted between
 * local day keys ("2026-12-11"), so they follow the person's own time zone. Relative imports: unit tests compile this.
 */

import { daysFrom } from './calendar';

/** The seven everyday groups the card ranks, in Home tile order (Cardio and Stretching are not muscles to train twice a week). */
export const rankedGroups = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Core'] as const;

/** Orange from this many days (GYM-276: ACSM advises training every major group at least twice a week). */
export const dueAfterDays = 7;

export type GroupGap = { group: string; days: number | null };

/**
 * Each group with the days since it was last trained up to today (null when never), longest first. Days still to
 * come are ignored. Ties keep the tile order.
 */
export function notTrained(days: Map<string, { groups: string[] }[]>, today: string, groups: readonly string[] = rankedGroups): GroupGap[] {
  const last = new Map<string, number>();
  for (const [key, workouts] of days) {
    const ago = daysFrom(key, today);
    if (ago < 0) continue;
    for (const workout of workouts) {
      for (const group of workout.groups) {
        const seen = last.get(group);
        if (seen === undefined || ago < seen) last.set(group, ago);
      }
    }
  }
  const order = (gap: GroupGap) => (gap.days === null ? Number.POSITIVE_INFINITY : gap.days);
  return groups
    .map((group, index) => ({ group, days: last.has(group) ? (last.get(group) as number) : null, index }))
    .sort((a, b) => order(b) - order(a) || a.index - b.index)
    .map(({ group, days: gap }) => ({ group, days: gap }));
}

/** "Not trained yet", "Today", "1 day", "9 days". */
export function gapText(days: number | null): string {
  if (days === null) return 'Not trained yet';
  if (days === 0) return 'Today';
  return `${days} ${days === 1 ? 'day' : 'days'}`;
}

/** Orange when a group was never trained or its gap is a week or more. */
export function isDue(days: number | null): boolean {
  return days === null || days >= dueAfterDays;
}

/** The card shows only once there is at least one finished workout. */
export function hasLogs(days: Map<string, unknown[]>): boolean {
  for (const list of days.values()) if (list.length > 0) return true;
  return false;
}
