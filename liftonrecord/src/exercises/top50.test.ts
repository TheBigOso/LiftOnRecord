/// <reference types="node" />
/**
 * Unit test for the top 50 exercises (GYM-235). Run from liftonrecord/ with:  node --test src/exercises/top50.test.ts
 * (Node strips the types itself). It reads the data files directly, so it needs no bundler.
 */

import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const app = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const repo = join(app, '..');
const read = (path: string) => JSON.parse(readFileSync(join(app, path), 'utf8'));

type Row = { slug: string; name: string; group: string; rankInGroup: number; main: string[]; helpers: string[]; equipmentType: string; equipment: string[]; seconds: number; stillAt: number; stillView: string };
const rows: Row[] = read('src/data/top50.json');
const frames: Record<string, { min: number[]; max: number[]; clipSeconds: number; views: Record<string, { yaw: number; pitch: number }> }> = read('src/data/top50-frames.json');
const index: [string, string, string[]][] = read('src/data/exercise-index.json');
const sorted: Record<string, [number, number]> = read('src/data/exercise-groups.json');
const groups = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Core', 'Cardio', 'Stretching'];
const listed = groups.slice(0, 7);
const equipment = ['Barbell', 'Dumbbell', 'Cable', 'Machine', 'Bodyweight', 'Other'];
const names = new Map(index.map(([id, name]) => [id, name]));
const assetsFile = readFileSync(join(app, 'src/exercises/assets.ts'), 'utf8');
// The bundled models are in their own file since GYM-241 (only test builds and builds with no server load it).
const modelAssetsFile = readFileSync(join(app, 'src/exercises/model-assets.ts'), 'utf8');

test('there are exactly 50 different exercises', () => {
  assert.equal(rows.length, 50);
  assert.equal(new Set(rows.map((row) => row.slug)).size, 50);
});

test('every slug is a library exercise with its library name and group', () => {
  for (const row of rows) {
    assert.ok(names.has(row.slug), `${row.slug} is not in exercise-index.json`);
    assert.equal(row.name, names.get(row.slug), `${row.slug} was renamed`);
    assert.ok(listed.includes(row.group), `${row.slug} has group ${row.group}`);
    assert.equal(groups[sorted[row.slug][0]], row.group, `${row.slug} is in another group in the exercise list`);
    assert.equal(equipment[sorted[row.slug][1]], row.equipmentType, `${row.slug} equipment type`);
  }
});

test('every exercise has a model in exports, a bundled copy, a picture and a meta file', () => {
  for (const { slug } of rows) {
    const glb = join(app, 'assets/models', `${slug}.glb`);
    assert.ok(existsSync(glb), `no assets/models/${slug}.glb`);
    assert.equal(readFileSync(glb).subarray(0, 4).toString('latin1'), 'glTF', `${slug}.glb is not a binary glTF`);
    const exported = join(repo, 'exports', `${slug}.glb`);
    if (existsSync(exported)) assert.equal(statSync(exported).size, statSync(glb).size, `${slug}.glb differs from exports/`);
    const webp = join(app, 'assets/exercises', `${slug}.webp`);
    assert.ok(existsSync(webp), `no assets/exercises/${slug}.webp`);
    assert.equal(readFileSync(webp).subarray(8, 12).toString('latin1'), 'WEBP', `${slug}.webp is not a WebP`);
    assert.ok(statSync(webp).size < 20000, `${slug}.webp is over 20 KB`);
    assert.ok(existsSync(join(repo, 'build/meta', `${slug}.json`)), `no build/meta/${slug}.json`);
    assert.ok(modelAssetsFile.includes(`'${slug}': require('@/assets/models/${slug}.glb')`), `${slug} model not required in model-assets.ts`);
    assert.ok(assetsFile.includes(`'${slug}': require('@/assets/exercises/${slug}.webp')`), `${slug} picture not required in assets.ts`);
  }
});

test('every group with an exercise list has some, ranked 1, 2, 3 in order', () => {
  for (const group of listed) {
    const ranks = rows.filter((row) => row.group === group).map((row) => row.rankInGroup);
    assert.ok(ranks.length >= 5, `${group} has only ${ranks.length}`);
    assert.deepEqual(ranks, ranks.map((_, i) => i + 1), `${group} ranks ${ranks}`);
  }
});

test('muscles, equipment and timing are filled in', () => {
  for (const row of rows) {
    assert.ok(row.main.length > 0, `${row.slug} has no main muscles`);
    assert.ok(row.helpers.every((m) => !row.main.includes(m)), `${row.slug} lists a muscle twice`);
    assert.ok(row.equipment.length > 0, `${row.slug} has no equipment`);
    assert.ok(row.seconds > 0 && row.stillAt >= 0 && row.stillAt <= row.seconds, `${row.slug} still moment ${row.stillAt} of ${row.seconds}`);
    assert.ok(['threeQuarter', 'front', 'side', 'back'].includes(row.stillView), `${row.slug} still view ${row.stillView}`);
  }
});

test('every model has a frame and three camera angles', () => {
  for (const { slug, seconds } of rows) {
    const frame = frames[slug];
    assert.ok(frame, `no frame for ${slug}`);
    for (let i = 0; i < 3; i++) assert.ok(frame.max[i] > frame.min[i], `${slug} box is flat`);
    assert.ok(Math.abs(frame.clipSeconds - seconds) < 0.2, `${slug} clip ${frame.clipSeconds}s, meta says ${seconds}s`);
    for (const view of ['front', 'side', 'back']) assert.ok(frame.views[view] && Number.isFinite(frame.views[view].yaw), `${slug} has no ${view} view`);
  }
});
