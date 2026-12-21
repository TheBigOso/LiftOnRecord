/**
 * Push, Pull, Legs tags (GYM-933, #933; Ryan, 2026-12-11: "I want the push pull to be a option in settings that
 * they can add."). Off by default; workout names keep describing the muscles (GYM-118). Relative imports only:
 * unit tests compile this file.
 *
 * Rule from the ticket: chest, shoulders, triceps = Push; back, biceps = Pull; legs, glutes = Legs; anything mixed
 * gets no tag. Arms splits by exercise (curls are biceps, presses down and extensions are triceps); Core, Cardio and
 * Stretching don't change the tag.
 */

export type PplTag = 'Push' | 'Pull' | 'Legs';

const byGroup: Record<string, PplTag> = { Chest: 'Push', Shoulders: 'Push', Back: 'Pull', Legs: 'Legs', Glutes: 'Legs' };

/** Push for a triceps exercise, Pull for a biceps one, null when the id doesn't say. */
export function armsTag(exerciseId: string): PplTag | null {
  const id = exerciseId.toLowerCase();
  if (/(tricep|pushdown|push-down|kickback|skull|extension|dip|close-grip)/.test(id)) return 'Push';
  if (/(curl|bicep|chin-up|chinup)/.test(id)) return 'Pull';
  return null;
}

/** The workout's tag from its muscle groups and exercises, or null when it is mixed or says nothing. */
export function pplTag(groups: string[], exercises: { id: string; group?: string }[] = []): PplTag | null {
  const tags = new Set<PplTag>();
  for (const group of groups) {
    if (byGroup[group]) tags.add(byGroup[group]);
  }
  const armsIds = exercises.filter((exercise) => exercise.group === 'Arms' || (groups.includes('Arms') && !exercise.group));
  if (groups.includes('Arms')) {
    for (const exercise of armsIds) {
      const tag = armsTag(exercise.id);
      if (tag) tags.add(tag);
    }
  }
  return tags.size === 1 ? [...tags][0] : null;
}
