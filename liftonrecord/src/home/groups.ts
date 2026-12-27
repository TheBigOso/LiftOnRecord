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

/** Starred groups come first. Inside each part the usual order stays. */
export function orderedGroups(starred: string[]): MuscleGroup[] {
  const star = muscleGroups.filter((group) => starred.includes(group));
  const rest = muscleGroups.filter((group) => !starred.includes(group));
  return [...star, ...rest];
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

/** Cardio and Stretching have no exercise lists yet (GYM-34, GYM-36), so they are never asked about. */
export const comingSoonGroups: string[] = ['Cardio', 'Stretching'];

/** The selected groups that have no exercise picked today. */
export function groupsWithoutPicks(selected: string[], picked: Record<string, number>): string[] {
  return selected.filter((group) => !comingSoonGroups.includes(group) && !(picked[group] > 0));
}

/** "Chest and Back: 3 exercises". */
export function planSummary(picked: Record<string, number>): string {
  const groups = Object.keys(picked).filter((group) => picked[group] > 0);
  const count = pickedCount(picked);
  return `${joinGroups(groups)}: ${count} ${count === 1 ? 'exercise' : 'exercises'}`;
}

/** The Select all tile (GYM-396): picks every muscle group, or takes them all off when all are picked. */
export function toggledAll(selected: string[]): string[] {
  return allPicked(selected) ? [] : [...selected, ...muscleGroups.filter((group) => !selected.includes(group))];
}

export function allPicked(selected: string[]): boolean {
  return muscleGroups.every((group) => selected.includes(group));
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
