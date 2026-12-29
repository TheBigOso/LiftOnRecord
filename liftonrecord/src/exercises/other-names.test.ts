/// <reference types="node" />
/**
 * Unit test for the other names of exercises (GYM-415). Run from liftonrecord/ with:
 *   node --test src/exercises/other-names.test.ts
 */

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const { hiddenCopies } = (await import(new URL('./spelling.ts', import.meta.url).href)) as typeof import('./spelling');

const data = join(dirname(fileURLToPath(import.meta.url)), '..', 'data');
const read = (file: string) => JSON.parse(readFileSync(join(data, file), 'utf8'));
const index: [string, string, string[]][] = read('exercise-index.json');
const others: Record<string, string[]> = read('other-names.json');
const ids = new Map(index.map(([id, name]) => [id, name]));

test('every other name belongs to an exercise the lists show', () => {
  for (const [id, names] of Object.entries(others)) {
    assert.ok(ids.has(id), `${id} is not in the library`);
    assert.ok(!hiddenCopies[id], `${id} is a hidden copy`);
    assert.ok(names.length > 0 && names.every((name) => name.trim() === name && name.length > 0), id);
  }
});

test('another name is never the name of a different exercise, and points to one exercise only', () => {
  const taken = new Map(index.map(([id, name]) => [name.toLowerCase(), id]));
  for (const [id, names] of Object.entries(others)) {
    for (const name of names) {
      const owner = taken.get(name.toLowerCase());
      assert.ok(owner === undefined, `${name} (${id}) already belongs to ${owner}`);
      taken.set(name.toLowerCase(), id);
    }
  }
});

test('well-known second names lead to our exercise', () => {
  const find = (name: string) => Object.entries(others).find(([, names]) => names.includes(name))?.[0];
  assert.equal(find('Back squat'), 'barbell-full-squat');
  assert.equal(find('RDL'), 'barbell-romanian-deadlift');
  assert.equal(find('Lying Leg Curl'), 'machine-lying-leg-curl'); // the machine exercise, not our bodyweight one
});
