/**
 * The next 200 exercises (GYM-240, GYM-242): together with the top 50 they are the top 250. The list is
 * src/data/top250-next.json, made by scripts/make-top250.py; the framing is src/data/top250-frames.json, made by
 * scripts/render-thumbs.py --list top250. Their still pictures ship with the app (top250-assets.ts). Their 3D models
 * do not: GYM-241 serves them from storage, so until that lands the exercise page shows the still picture and a
 * "3D model downloads when you open it" note in place of the player.
 */

import framesJson from '@/data/top250-frames.json';
import rowsJson from '@/data/top250-next.json';

import { pictures } from './top250-assets';
import type { ModelFrame, TopExercise } from './top50';

export const next200 = rowsJson as TopExercise[];
const frames = framesJson as unknown as Record<string, ModelFrame>;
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

/** The still picture of one of the next 200, for expo-image, or undefined. */
export function nextPictureFor(id: string): number | undefined {
  return pictures[id];
}

/** The framing worked out for the model in storage (GYM-241 plays it once the download lands), or undefined. */
export function nextFrameFor(id: string): ModelFrame | undefined {
  return frames[id];
}

/** The name the list shows (the reviewed name where GYM-242 changed the library one), or undefined. */
export function nextDisplayName(id: string): string | undefined {
  return bySlug.get(id)?.name;
}
