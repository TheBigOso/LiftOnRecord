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

/** "Legs", "Legs and Glutes", "Chest, Back and Legs". */
export function joinGroups(groups: string[]): string {
  if (groups.length <= 1) return groups.join('');
  return `${groups.slice(0, -1).join(', ')} and ${groups[groups.length - 1]}`;
}
