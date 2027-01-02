import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { numberMatch, numberTyped } from './number-search';
import { recoveryExercises } from './recovery';
import { hiddenCopies } from './spelling';

const app = process.env.GYM_APP ?? process.cwd();
const read = (name: string) => JSON.parse(readFileSync(`${app}/src/data/${name}`, 'utf8'));
const numbers = read('exercise-numbers.json') as string[];

test('every exercise has one number and no two share one', () => {
  const have = new Set(numbers);
  assert.equal(have.size, numbers.length, 'an exercise is in the list twice');
  const ids = [...(read('exercise-index.json') as [string][]).map(([id]) => id), ...recoveryExercises.map(({ id }) => id)];
  const missing = ids.filter((id) => !have.has(id) && !hiddenCopies[id]);
  assert.deepEqual(missing, [], 'run scripts/make-exercise-numbers.py');
  for (const [copy, shown] of Object.entries(hiddenCopies)) assert.ok(!have.has(copy) && have.has(shown), copy);
});

test('the first 12,047 numbers never change', () => {
  // New exercises come after these. When this fails the list was sorted or edited: put it back, do not change the hash.
  assert.equal(createHash('sha256').update(numbers.slice(0, 12047).join('\n')).digest('hex'), '69e639b3f21850632b31fc02ff272b8f910eb19ba3ca1e090054f31dd6f2be80');
  assert.equal(numbers[0], 'barbell-bench-press');
});

test('only words that start with # look for a number', () => {
  assert.deepEqual(['#2', ' # 12001 ', '#002', '#0', '#', '2', '10 meter', '#2 press', ''].map(numberTyped), ['2', '12001', '2', '0', null, null, null, null, null]);
  assert.deepEqual([2, 20, 12, undefined].map((number) => numberMatch(number, '2')), [0, 1, -1, -1]);
});
