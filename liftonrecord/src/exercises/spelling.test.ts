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

test('a hidden copy points to an exercise the lists show, which has its name or finds it in search', () => {
  assert.equal(Object.keys(hiddenCopies).length, 3);
  const aliases = new Map(index.map(([id, , other]) => [id, other]));
  for (const [copy, shown] of Object.entries(hiddenCopies)) {
    assert.ok(names.has(copy) && names.has(shown), `${copy} or ${shown} is not in the library`);
    assert.ok(!hiddenCopies[shown]);
    assert.ok([names.get(shown), ...aliases.get(shown)!].includes(names.get(copy)!), `${names.get(copy)} does not find ${shown}`);
  }
});

test('the hidden copies are these, and a copy under another name moves exactly like the exercise shown', () => {
  assert.deepEqual(hiddenCopies, {
    'bodyweight-side-lying-shoulder-external-rotation': 'side-lying-external-rotation',
    'dumbbell-contralateral-forward-lunge': 'dumbbell-one-arm-lunge',
    'dumbbell-revers-grip-biceps-curl': 'dumbbell-reverse-grip-biceps-curl',
  });
  const records = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'src', 'exercises');
  const motion = (id: string) => {
    const { poses, keyframes } = JSON.parse(readFileSync(join(records, `${id}.json`), 'utf8'));
    assert.ok(poses && keyframes, `${id} has no motion`);
    return { poses, keyframes };
  };
  for (const [copy, shown] of Object.entries(hiddenCopies)) {
    if (names.get(copy) !== names.get(shown)) assert.deepEqual(motion(copy), motion(shown), `${copy} moves differently from ${shown}`);
  }
});

test('no two exercises in the lists share the name Frog Crunch (issue 993)', () => {
  assert.equal(names.get('frog-crunch'), 'Frog Crunch');
  assert.equal(names.get('frog-crunch-2'), 'Frog Tuck Crunch');
});
