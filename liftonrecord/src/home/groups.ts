/** The nine muscle groups on Home, and the small rules around them (GYM-86, GYM-87, GYM-123). */

export const muscleGroups = [
  'Chest',
  'Back',
  'Shoulders',
  'Arms',
  'Legs',
  'Glutes',
  'Core',
  'Cardio',
  'Stretching',
] as const;

export type MuscleGroup = (typeof muscleGroups)[number];

/**
 * Kinds of training that cut across the muscle groups (Ryan, 2026-12-29, GYM-418). They are a second label: a push-up
 * stays a Chest exercise and is in Calisthenics too, so Stats and Not trained lately keep counting muscles.
 * Recovery (GYM-472) is the one exception: its four exercises have no muscle group, it is their only group.
 */
export const extraCategories = ['Strongman', 'Calisthenics', 'Jump rope', 'Olympic lifts', 'Plyometrics', 'Yoga', 'Agility and speed', 'Recovery'] as const;

export type Category = MuscleGroup | (typeof extraCategories)[number];

/** Everything an exercise list can be narrowed to, in tile order. */
export const allCategories: readonly Category[] = [...muscleGroups, ...extraCategories];

/** What people type to find an extra category. */
export const extraCategoryWords: Record<(typeof extraCategories)[number], string> = {
  Strongman: 'strongman strong man',
  Calisthenics: 'calisthenics',
  'Jump rope': 'jump rope roping jumping skipping',
  'Olympic lifts': 'olympic lifts lifting weightlifting',
  Plyometrics: 'plyometrics plyo jumps',
  Yoga: 'yoga',
  'Agility and speed': 'agility and speed',
  Recovery: 'recovery',
};

/**
 * The tiles: starred ones first, then the muscle groups, each part in the usual order. The extra categories stay folded
 * away (`folded`) until More categories is pressed, except a starred or selected one (GYM-418).
 */
export function orderedGroups(starred: string[], selected: string[] = [], open = false): { tiles: Category[]; folded: Category[] } {
  const star = allCategories.filter((group) => starred.includes(group));
  const rest = muscleGroups.filter((group) => !starred.includes(group));
  const extra = extraCategories.filter((group) => !starred.includes(group));
  return {
    tiles: [...star, ...rest, ...extra.filter((group) => open || selected.includes(group))],
    folded: extra.filter((group) => !selected.includes(group)),
  };
}

export function toggled(list: string[], group: string): string[] {
  return list.includes(group) ? list.filter((item) => item !== group) : [...list, group];
}

/**
 * The day's muscle groups after the picked exercises change (GYM-348). The group of a picked exercise joins the day by
 * itself. A group that joined that way leaves again with its last exercise; one the person chose stays.
 * `picked` is how many exercises are picked in each group, and `joined` the groups that came from picks.
 */
export function dayAfterPicks(selected: string[], joined: string[], picked: Record<string, number>): { selected: string[]; joined: string[] } {
  const has = (group: string) => picked[group] > 0;
  const added = Object.keys(picked).filter((group) => has(group) && !selected.includes(group));
  return {
    selected: [...selected.filter((group) => has(group) || !joined.includes(group)), ...added],
    joined: [...joined.filter((group) => has(group) && selected.includes(group)), ...added],
  };
}

/**
 * The day's muscle groups after the checkboxes on Pick exercises change (GYM-372). Unchecking one takes it off the day,
 * unless an exercise of it is picked. Checking it again puts back one that was taken off this way; checking any other
 * group only lists its exercises, and it joins the day with its first pick (dayAfterPicks).
 */
export function dayAfterChecks(
  selected: string[],
  before: string[],
  after: string[],
  takenOff: string[],
  picked: Record<string, number>
): { selected: string[]; takenOff: string[] } {
  const off = selected.filter((group) => before.includes(group) && !after.includes(group) && !(picked[group] > 0));
  const back = takenOff.filter((group) => after.includes(group) && !selected.includes(group));
  return {
    selected: [...selected.filter((group) => !off.includes(group)), ...back],
    takenOff: [...takenOff.filter((group) => !after.includes(group)), ...off],
  };
}

export function pickedCount(picked: Record<string, number>): number {
  return Object.values(picked).reduce((sum, n) => sum + n, 0);
}

/** The selected groups that have no exercise picked today. */
export function groupsWithoutPicks(selected: string[], picked: Record<string, number>): string[] {
  return selected.filter((group) => !(picked[group] > 0));
}

/** "Chest and Back: 3 exercises". */
export function planSummary(picked: Record<string, number>): string {
  const groups = Object.keys(picked).filter((group) => picked[group] > 0);
  const count = pickedCount(picked);
  return `${joinGroups(groups)}: ${count} ${count === 1 ? 'exercise' : 'exercises'}`;
}

/** What the app says while the All tile is on (Ryan, 2026-12-30, GYM-396). */
export const allSelectedLine = 'All muscle groups are selected';

export function allPicked(selected: string[]): boolean {
  return muscleGroups.every((group) => selected.includes(group));
}

/**
 * The All tile is on from the start: until a group is picked every exercise is listed. Also with all nine picked by hand
 * (GYM-396). `off` is true once the person unselected it with no group picked (GYM-445).
 */
export function allOn(selected: string[], off = false): boolean {
  return selected.length === 0 ? !off : allPicked(selected);
}

/** The day in one line: "Chest and Back", or "All muscle groups" instead of nine names (GYM-396). */
export function dayLine(selected: string[]): string {
  return allPicked(selected) ? 'All muscle groups' : joinGroups(selected);
}

/** "Legs", "Legs and Glutes", "Chest, Back and Legs". */
export function joinGroups(groups: string[]): string {
  if (groups.length <= 1) return groups.join('');
  return `${groups.slice(0, -1).join(', ')} and ${groups[groups.length - 1]}`;
}
