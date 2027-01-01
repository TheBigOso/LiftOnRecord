/// <reference types="node" />
/**
 * Unit test for the extra categories (GYM-418). Run from liftonrecord/ with:
 *   node --test src/home/categories.test.ts
 */

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const { extraCategories, muscleGroups, orderedGroups } = (await import(new URL('./groups.ts', import.meta.url).href)) as typeof import('./groups');

const data = join(dirname(fileURLToPath(import.meta.url)), '..', 'data');
const read = (file: string) => JSON.parse(readFileSync(join(data, file), 'utf8'));
const lists: Record<string, string[]> = read('exercise-categories.json');
const groups: Record<string, [number, number]> = read('exercise-groups.json');

test('every extra category has exercises, each once, and each one keeps its muscle group', () => {
  assert.deepEqual(Object.keys(lists), extraCategories.filter((category) => category !== 'Recovery'));
  for (const [category, ids] of Object.entries(lists)) {
    assert.ok(ids.length >= 100, `${category} has ${ids.length}`);
    assert.equal(new Set(ids).size, ids.length, category);
    for (const id of ids) assert.ok(muscleGroups[groups[id]?.[0]], `${id} has no muscle group`);
  }
});

test('well-known exercises are where people look for them', () => {
  const has: [string, string][] = [['Calisthenics', 'push-up'], ['Calisthenics', 'pull-up'], ['Strongman', 'strongman-tire-flip'], ['Olympic lifts', 'barbell-power-clean'], ['Plyometrics', 'box-jump']];
  for (const [category, part] of has) assert.ok(lists[category].some((id) => id.includes(part)), `${part} is not in ${category}`);
  assert.ok(!lists.Strongman.some((id) => id.includes('leg-press')));
  assert.ok(!lists.Plyometrics.some((id) => id.includes('jump-rope')));
});

test('the extra tiles stay folded until opened, except a starred or selected one', () => {
  assert.deepEqual(orderedGroups([]), { tiles: [...muscleGroups], folded: [...extraCategories] });
  assert.equal(orderedGroups([], [], true).tiles.length, 17);
  const some = orderedGroups(['Yoga', 'Back'], ['Strongman']);
  assert.deepEqual(some.tiles.slice(0, 2), ['Back', 'Yoga']);
  assert.equal(some.tiles.at(-1), 'Strongman');
  assert.equal(some.tiles.length, 11);
  assert.ok(!some.folded.includes('Yoga') && !some.folded.includes('Strongman'));
});
