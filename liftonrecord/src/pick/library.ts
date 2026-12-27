/**
 * The exercise library as Pick exercises sees it (GYM-06, GYM-83): every exercise with its muscle group and equipment.
 * Names come from the stand-in index (the top 250 list's reviewed name where GYM-242 changed it), groups and equipment
 * from a file made by scripts/make-exercise-groups.py.
 * The server catalog (GYM-18, GYM-54) replaces both.
 */

import { hiddenCopies, oldSpellings } from '@/exercises/spelling';
import { nextDisplayName } from '@/exercises/top250';
import { muscleGroups } from '@/home/groups';

type Entry = [id: string, name: string, aliases: string[]];
export type Exercise = { id: string; name: string; group: string; equipment: number };

export const equipmentNames = ['Barbell', 'Dumbbell', 'Cable', 'Machine', 'Bodyweight', 'Other'] as const;

/** Cardio and Stretching have no exercise lists yet (GYM-123). */
export const comingSoonNames: readonly string[] = ['Cardio', 'Stretching'];

let all: Exercise[] | null = null;
let byId: Map<string, Exercise> | null = null;
/** Library names that the top 250 list shows differently and old spellings, lower case, to the exercise (a shared workout may use either). */
let oldNames: Map<string, Exercise> | null = null;

function load(): Exercise[] {
  if (!all) {
    const names = require('@/data/exercise-index.json') as Entry[];
    const sorted = require('@/data/exercise-groups.json') as Record<string, [number, number]>;
    all = names
      .filter(([id]) => sorted[id])
      .map(([id, name]) => ({ id, name: nextDisplayName(id) ?? name, group: muscleGroups[sorted[id][0]], equipment: sorted[id][1] }))
      .sort((a, b) => a.name.localeCompare(b.name));
    byId = new Map(all.map((exercise) => [exercise.id, exercise]));
    oldNames = new Map(names.filter(([id, name]) => byId!.get(id) && byId!.get(id)!.name !== name).map(([id, name]) => [name.toLowerCase(), byId!.get(id)!]));
    for (const [copy, shown] of Object.entries(hiddenCopies)) {
      if (byId.get(copy) && byId.get(shown)) oldNames.set(byId.get(copy)!.name.toLowerCase(), byId.get(shown)!);
    }
    for (const [id, old] of Object.entries(oldSpellings)) {
      const exercise = byId.get(hiddenCopies[id] ?? id);
      if (exercise) oldNames.set(old.toLowerCase(), exercise);
    }
  }
  return all;
}

export function exerciseById(id: string): Exercise | undefined {
  load();
  return byId!.get(id);
}

/** Every exercise in the given muscle groups, A to Z, without the hidden copies (GYM-399). */
export function exercisesIn(groups: readonly string[]): Exercise[] {
  return load().filter((exercise) => groups.includes(exercise.group) && !hiddenCopies[exercise.id]);
}

/** The exercise with this exact name, case ignored (a friend's shared workout names its exercises). */
export function exerciseByName(name: string): Exercise | undefined {
  const wanted = name.trim().toLowerCase();
  return load().find((exercise) => exercise.name.toLowerCase() === wanted && !hiddenCopies[exercise.id]) ?? oldNames!.get(wanted);
}
