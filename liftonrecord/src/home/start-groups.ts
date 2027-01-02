/**
 * Which muscle groups are ticked when picking starts (Ryan, 2027-01-02, GYM-495): All, none, or the ones the person chose
 * in the gear on Pick exercises. Kept on the device. Changing the tiles by hand is for that time only.
 */

import { allCategories } from './groups';

export type StartGroups = 'all' | 'none' | string[];

/** What is kept on the device, made safe: groups this build does not know are skipped, and with none left it is All. */
export function startGroupsFor(kept: unknown): StartGroups {
  if (kept === 'none') return 'none';
  if (!Array.isArray(kept)) return 'all';
  const known = allCategories.filter((group) => kept.includes(group));
  return known.length > 0 ? known : 'all';
}

/** The choice after a group is tapped in the gear. The last one taken off leaves none. */
export function startGroupToggled(start: StartGroups, group: string): StartGroups {
  const list = Array.isArray(start) ? start : [];
  const next = allCategories.filter((item) => (item === group ? !list.includes(item) : list.includes(item)));
  return next.length > 0 ? next : 'none';
}

type Day = { selectedGroups: string[]; groupsFromPicks: string[]; allOff: boolean };

/** The day's muscle groups with nothing changed by hand yet. */
export function dayAtStart(start: StartGroups): Day {
  return { selectedGroups: Array.isArray(start) ? [...start] : [], groupsFromPicks: [], allOff: start === 'none' };
}

/**
 * The Muscle group page opens with nothing ticked, not even All: what the person starts with is ticked again (GYM-445).
 * With exercises picked or a workout going it is only All, so their day never gets a group by itself. Null: no change.
 */
export function dayOnOpen(now: { selectedGroups: string[]; allOff: boolean }, start: StartGroups, busy: boolean): Partial<Day> | null {
  if (!now.allOff || start === 'none') return null;
  return now.selectedGroups.length > 0 || busy ? { allOff: false } : dayAtStart(start);
}

/** Whether the day still is what `start` gave it. */
export function sameAsStart(selectedGroups: string[], start: StartGroups): boolean {
  const from = dayAtStart(start).selectedGroups;
  return from.length === selectedGroups.length && from.every((group) => selectedGroups.includes(group));
}
