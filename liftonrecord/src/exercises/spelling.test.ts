/// <reference types="node" />
/**
 * Unit test for the corrected exercise names (GYM-399). Run from liftonrecord/ with:
 *   node --test src/exercises/spelling.test.ts
 */

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const { hiddenCopies, oldSpellings } = (await import(new URL('./spelling.ts', import.meta.url).href)) as typeof import('./spelling');

const data = join(dirname(fileURLToPath(import.meta.url)), '..', 'data');
const index: [string, string, string[]][] = JSON.parse(readFileSync(join(data, 'exercise-index.json'), 'utf8'));
const names = new Map(index.map(([id, name]) => [id, name]));

test('no exercise name has a known misspelling', () => {
  const wrong = /\b(bycicle|wtih|revers|izometric|agains|gobelt|elevanted|dumbell|hawaian|stagged|multy|lyine|extrernal|resitance|siting|deficite|graviton)\b/i;
  assert.deepEqual(index.filter(([, name]) => wrong.test(name)), []);
});

test('every old spelling belongs to an exercise that now has another name, and is no other exercise', () => {
  const now = new Set(index.map(([, name]) => name.toLowerCase()));
  assert.equal(Object.keys(oldSpellings).length, 28);
  for (const [id, old] of Object.entries(oldSpellings)) {
    assert.ok(names.has(id), `${id} is not in the library`);
    assert.ok(!now.has(old.toLowerCase()), `${old} is still a name`);
  }
});

test('a hidden copy has the same name as the exercise the lists show', () => {
  for (const [copy, shown] of Object.entries(hiddenCopies)) {
    assert.equal(names.get(copy), names.get(shown));
    assert.ok(!hiddenCopies[shown]);
  }
});
