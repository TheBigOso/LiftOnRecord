/**
 * The top 50 exercises (GYM-235): the most common gym exercises in the library, with their still pictures (GYM-237)
 * and 3D models (GYM-238). The list is src/data/top50.json, made by scripts/make-top50.py; the framing and camera
 * angles are src/data/top50-frames.json, made by scripts/render-thumbs.py. Every other exercise has none of these yet.
 */

import framesJson from '@/data/top50-frames.json';
import rowsJson from '@/data/top50.json';

import { pictures } from './assets';
import { models } from './model-source';
import { newFrameFor } from './new-models';
import { nextExercise, nextFrameFor, nextPictureFor } from './top250';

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
  /** The new-style models: what to look at, and the height and width (per angle) to fit in the box, in metres. */
  fit?: { center: [number, number, number]; height: number; width: { front: number; side: number; back: number } };
};

export const top50 = rowsJson as TopExercise[];
const frames = framesJson as unknown as Record<string, ModelFrame>;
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
 * The framing of an exercise whose model this build can play (bundled, or downloadable from Storage, GYM-241), or
 * undefined when it has none yet (the player shows the stand-in). The player gets the file from model-source.ts.
 * The next 200 (GYM-240) are in Storage only, with their framing in top250-frames.json (GYM-242): they play in
 * builds that download models, and builds with no server address show their still picture instead (model-box.tsx).
 */
export function modelFor(id: string): { frame: ModelFrame; exercise?: TopExercise } | undefined {
  const frame = newFrameFor(id) ?? frames[id] ?? nextFrameFor(id);
  const exercise = bySlug.get(id) ?? nextExercise(id);
  return models.has(id) && frame ? { frame, exercise } : undefined;
}
