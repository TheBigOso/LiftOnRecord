/**
 * The 3D model of every exercise in the library, all 2,871 (src/data/library-models.json, made by
 * scripts/make-library-models.mjs): the size and sha256 of its file in Supabase Storage, and for each exercise
 * outside the top 250 the framing the player needs. The top 250 keep their own reviewed frames (top50.ts,
 * top250.ts) and are also in the start-up manifest (model-manifest.json).
 *
 * The files are in the same bucket as the top 250's, under the same kind of path. The data is read only when an
 * exercise is first opened, so it costs nothing at start-up.
 */

import type { Library, ModelEntry } from './model-core';
import type { ModelFrame } from './top50';

/** One line: size, sha256, then (outside the top 250) the box, the clip length, lying, the angles and the see-through parts. */
type Row = [
  bytes: number,
  sha256: string,
  box?: [number, number, number, number, number, number],
  clipSeconds?: number,
  lying?: 0 | 1,
  views?: [number, number, number, number, number, number],
  seeThrough?: ModelFrame['seeThrough'],
];
type Data = { commit: string; body: string; count: number; totalBytes: number; models: Record<string, Row> };

let data: Data | null = null;
function rows(): Record<string, Row> {
  data ??= require('@/data/library-models.json') as Data;
  return data.models;
}

/** The line of one exercise, or undefined for an id the library does not have (never a built-in property name). */
function rowOf(slug: string): Row | undefined {
  const all = rows();
  return Object.prototype.hasOwnProperty.call(all, slug) ? all[slug] : undefined;
}

function entryOf(slug: string, row: Row): ModelEntry {
  // The same path form as the manifest: a changed file gets a new path, so an old saved copy is never used for it.
  return { slug, path: `${slug}/${row[1].slice(0, 12)}.glb`, bytes: row[0], sha256: row[1] };
}

/** The framing worked out for a library model, or undefined (the top 250 have their own; an unknown id has none). */
export function libraryFrameFor(slug: string): ModelFrame | undefined {
  const row = rowOf(slug);
  if (!row || !row[2] || !row[5] || row[3] === undefined) return undefined;
  const [box, clipSeconds, lying, v, seeThrough] = [row[2], row[3], row[4], row[5], row[6]];
  return {
    min: [box[0], box[1], box[2]],
    max: [box[3], box[4], box[5]],
    clipSeconds,
    lying: lying === 1,
    views: { front: { yaw: v[0], pitch: v[1] }, side: { yaw: v[2], pitch: v[3] }, back: { yaw: v[4], pitch: v[5] } },
    ...(seeThrough ? { seeThrough } : {}),
  };
}

/** The library as the model source uses it (model-core.ts). */
export const library: Library = {
  entry(slug) {
    const row = rowOf(slug);
    return row ? entryOf(slug, row) : undefined;
  },
  all() {
    return Object.entries(rows()).map(([slug, row]) => entryOf(slug, row));
  },
};
