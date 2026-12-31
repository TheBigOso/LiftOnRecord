/**
 * The next 200 exercises (GYM-240, GYM-242): together with the top 50 they are the top 250. The list is
 * src/data/top250-next.json, made by scripts/make-top250.py. Their pictures
 * (stills.ts) and 3D models (new-models.ts) are like every other exercise's.
 */

import rowsJson from '@/data/top250-next.json';

import type { TopExercise } from './top50';

export const next200 = rowsJson as TopExercise[];
const bySlug = new Map(next200.map((row) => [row.slug, row]));
const rank = new Map(next200.map((row, index) => [row.slug, index]));

/** The row of one of the next 200, or undefined. */
export function nextExercise(id: string): TopExercise | undefined {
  return bySlug.get(id);
}

/** Where the exercise sits in the next 200 (0 first), or -1 when it is not one of them. */
export function nextRank(id: string): number {
  return rank.get(id) ?? -1;
}

/** The name the list shows (the reviewed name where GYM-242 changed the library one), or undefined. */
export function nextDisplayName(id: string): string | undefined {
  return bySlug.get(id)?.name;
}
