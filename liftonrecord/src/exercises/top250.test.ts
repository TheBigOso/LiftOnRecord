/// <reference types="node" />
/**
 * Unit test for the next 200 exercises (the top 250, GYM-240 and GYM-242). Run from liftonrecord/ with:
 *   node --test src/exercises/top250.test.ts
 * It reads the data files directly, so it needs no bundler.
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
type Frame = { min: number[]; max: number[]; clipSeconds: number; lying: boolean; views: Record<string, { yaw: number; pitch: number }>; seeThrough?: Record<string, string[]> };
const rows: Row[] = read('src/data/top250-next.json');
const top50: Row[] = read('src/data/top50.json');
const frames: Record<string, Frame> = read('src/data/top250-frames.json');
const index: [string, string, string[]][] = read('src/data/exercise-index.json');
const sorted: Record<string, [number, number]> = read('src/data/exercise-groups.json');
const groups = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Core', 'Cardio', 'Stretching'];
const equipment = ['Barbell', 'Dumbbell', 'Cable', 'Machine', 'Bodyweight', 'Other'];
const muscles = ['Chest', 'Front shoulders', 'Side shoulders', 'Rear shoulders', 'Triceps', 'Biceps', 'Forearms', 'Lats', 'Upper back', 'Upper traps', 'Rotator cuff', 'Serratus', 'Lower back', 'Abs', 'Obliques', 'Glutes', 'Side glutes', 'Quads', 'Hamstrings', 'Inner thighs', 'Hip flexors', 'Calves'];
const names = new Map(index.map(([id, name]) => [id, name]));
// Display names and groups the GYM-242 reviews changed (scripts/make-top250.py NAMES and GROUP_DIFFERS).
const renamed: Record<string, string> = {
  'air-bike': 'Bicycle Crunch',
  'cable-cross-over-revers-fly': 'Cable Crossover Reverse Fly',
  'cable-one-arm-lat-pulldown': 'Cable One Arm Lat Pulldown',
  'cable-reverse-grip-pushdown': 'Cable Reverse Grip Pushdown',
  'box-squat': 'Bodyweight Box Squat',
  'circles-arm': 'Arm Circles',
};
const regrouped: Record<string, string> = {};
// Clips that do not match their meta length yet (none since the GYM-242 sled rebuild was re-rendered).
const clipPending = new Set<string>([]);
const counts: Record<string, number> = { Chest: 24, Back: 25, Shoulders: 22, Arms: 26, Legs: 31, Glutes: 22, Core: 26, Cardio: 12, Stretching: 12 };

test('there are exactly 200 different exercises, none in the top 50', () => {
  assert.equal(rows.length, 200);
  assert.equal(new Set(rows.map((row) => row.slug)).size, 200);
  const first = new Set(top50.map((row) => row.slug));
  for (const { slug } of rows) assert.ok(!first.has(slug), `${slug} is already in the top 50`);
});

test('every slug is a library exercise with a meta file, its library name (or a reviewed one) and group', () => {
  for (const row of rows) {
    assert.ok(names.has(row.slug), `${row.slug} is not in exercise-index.json`);
    assert.ok(existsSync(join(repo, 'build/meta', `${row.slug}.json`)), `no build/meta/${row.slug}.json`);
    assert.equal(row.name, renamed[row.slug] ?? names.get(row.slug), `${row.slug} name`);
    assert.ok(/^[A-Z0-9]/.test(row.name) && !row.name.includes('  '), `${row.slug} name ${row.name}`);
    assert.ok(groups.includes(row.group), `${row.slug} has group ${row.group}`);
    if (!['Cardio', 'Stretching'].includes(row.group)) {
      assert.equal(regrouped[row.slug] ?? groups[sorted[row.slug][0]], row.group, `${row.slug} is in another group in the exercise list`);
    }
    assert.equal(equipment[sorted[row.slug][1]], row.equipmentType, `${row.slug} equipment type`);
  }
});

test('every group has its count, ranked 1, 2, 3 in order', () => {
  for (const group of groups) {
    const ranks = rows.filter((row) => row.group === group).map((row) => row.rankInGroup);
    assert.equal(ranks.length, counts[group], `${group} has ${ranks.length}`);
    assert.deepEqual(ranks, ranks.map((_, i) => i + 1), `${group} ranks ${ranks}`);
  }
});

test('muscles, equipment and timing are filled in', () => {
  for (const row of rows) {
    assert.ok(row.main.length > 0, `${row.slug} has no main muscles`);
    for (const m of [...row.main, ...row.helpers]) assert.ok(muscles.includes(m), `${row.slug} muscle ${m}`);
    assert.ok(row.helpers.every((m) => !row.main.includes(m)), `${row.slug} lists a muscle twice`);
    assert.ok(row.equipment.length > 0, `${row.slug} has no equipment`);
    assert.ok(row.seconds > 0 && row.stillAt >= 0 && row.stillAt <= row.seconds, `${row.slug} still moment ${row.stillAt} of ${row.seconds}`);
    assert.ok(['threeQuarter', 'front', 'side', 'back'].includes(row.stillView), `${row.slug} still view ${row.stillView}`);
  }
});

test('every exercise has a small WebP still picture', () => {
  for (const { slug } of rows) {
    const webp = join(app, 'assets/exercises', `${slug}.webp`);
    assert.ok(existsSync(webp), `no assets/exercises/${slug}.webp`);
    assert.equal(readFileSync(webp).subarray(8, 12).toString('latin1'), 'WEBP', `${slug}.webp is not a WebP`);
    assert.ok(statSync(webp).size < 20000, `${slug}.webp is over 20 KB`);
  }
});

test('every model has a frame, three camera angles and valid see-through lists', () => {
  assert.deepEqual(Object.keys(frames).sort(), rows.map((row) => row.slug).sort(), 'frames and list differ');
  for (const { slug, seconds } of rows) {
    const frame = frames[slug];
    for (let i = 0; i < 3; i++) assert.ok(frame.max[i] > frame.min[i], `${slug} box is flat`);
    if (!clipPending.has(slug)) assert.ok(Math.abs(frame.clipSeconds - seconds) < 0.2, `${slug} clip ${frame.clipSeconds}s, meta says ${seconds}s`);
    for (const view of ['front', 'side', 'back']) {
      const v = frame.views[view];
      assert.ok(v && Number.isFinite(v.yaw) && v.pitch >= 0 && v.pitch <= 60, `${slug} ${view} view`);
    }
    for (const [view, ids] of Object.entries(frame.seeThrough ?? {})) {
      assert.ok(['front', 'side', 'back'].includes(view) && ids.length > 0, `${slug} see-through ${view}`);
    }
  }
});

test('the reviewed framing rules hold: lying twist stays lying, decline Front looks from above', () => {
  assert.equal(frames['lying-crossed-legs-twist'].lying, true);
  for (const slug of ['barbell-decline-wide-grip-press', 'dumbbell-decline-fly']) assert.equal(frames[slug].views.front.pitch, 50, slug);
  assert.equal(frames['high-bar-inverted-row'].views.side.yaw, -72);
});
