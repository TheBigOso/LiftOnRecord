/**
 * The top 50 exercises (GYM-235): the most common gym exercises in the library, with their still pictures (GYM-237)
 *. The list is src/data/top50.json, made by scripts/make-top50.py. The 3D models of every exercise are in
 * new-models.ts (GYM-417).
 */

import rowsJson from '@/data/top50.json';

import { pictures } from './assets';
import { newFrameFor } from './new-models';
import { nextExercise, nextPictureFor } from './top250';

export type ViewAngle = { yaw: number; pitch: number };
export type TopExercise = {
  slug: string;
  name: string;
  group: string;
  rankInGroup: number;
  /** The muscles that do the work, in plain words. */
  main: string[];
  /** The muscles that help. */
  helpers: string[];
  equipmentType: string;
  equipment: string[];
  /** The clip length in seconds. */
  seconds: number;
  /** The moment the still picture shows, in seconds. */
  stillAt: number;
  stillView: string;
};
/** The box around the body and what it moves, in metres, and the three camera angles worked out from the body. */
export type ModelFrame = {
  min: [number, number, number];
  max: [number, number, number];
  clipSeconds: number;
  lying: boolean;
  views: { front: ViewAngle; side: ViewAngle; back: ViewAngle };
  /** Per angle, the parts (mesh ids) that stand in front of the body and are drawn see-through: a tower, an upright, a plate. */
  seeThrough?: { front?: string[]; side?: string[]; back?: string[] };
  /** What to look at, and the height and width (per angle) to fit in the box, in metres. */
  fit?: { center: [number, number, number]; height: number; width: { front: number; side: number; back: number } };
};

export const top50 = rowsJson as TopExercise[];
const bySlug = new Map(top50.map((row) => [row.slug, row]));
const rank = new Map(top50.map((row, index) => [row.slug, index]));

export function topExercise(id: string): TopExercise | undefined {
  return bySlug.get(id);
}

/** Where the exercise sits in the top 50 (0 is the most common), or -1 when it is not one of them. */
export function topRank(id: string): number {
  return rank.get(id) ?? -1;
}

/** The still picture, for expo-image, or undefined when the exercise has none yet (the top 250 have one). */
export function pictureFor(id: string): number | undefined {
  return pictures[id] ?? nextPictureFor(id);
}

/**
 * The framing of an exercise's 3D model (every exercise has one since GYM-417), with its row when it is one of the
 * top 250. The player gets the files from model-source.ts.
 */
export function modelFor(id: string): { frame: ModelFrame; exercise?: TopExercise } | undefined {
  const frame = newFrameFor(id);
  return frame ? { frame, exercise: bySlug.get(id) ?? nextExercise(id) } : undefined;
}
