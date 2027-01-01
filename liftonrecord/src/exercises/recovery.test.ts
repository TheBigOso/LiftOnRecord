import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { isRecovery, recoveryExercises, recoveryNames } from './recovery';
import { isTimed, startFor, timedRows } from './timed';

const app = process.env.GYM_APP ?? process.cwd();
const taken = new Set((JSON.parse(readFileSync(`${app}/src/data/exercise-index.json`, 'utf8')) as [string, string][]).flatMap(([id, name]) => [id, name.toLowerCase()]));
const models = JSON.parse(readFileSync(`${app}/src/data/exercise-models.json`, 'utf8')) as Record<string, unknown>;

test('the four are logged in minutes and no other exercise has their id or name', () => {
  assert.deepEqual(recoveryExercises.map((exercise) => exercise.name), ['Cold Plunge', 'Hot Tub', 'Sauna', 'Steam Room']);
  for (const { id, name, others } of recoveryExercises) {
    assert.ok(isTimed(id) && isRecovery(id), id);
    for (const word of [id, name.toLowerCase(), ...others.map((other) => other.toLowerCase())]) assert.ok(!taken.has(word), word);
    assert.ok(models[id], `${id} has no 3D model`);
  }
  assert.ok(!isRecovery('swimming-breaststroke') && !isRecovery(undefined));
  assert.deepEqual(recoveryNames('push-up'), []);
});

test('they start shorter than a swim, and last time wins', () => {
  assert.deepEqual(['sauna', 'cold-plunge', 'swimming-breaststroke'].map(startFor), [15, 5, 30]);
  assert.equal(timedRows(undefined, undefined, startFor('cold-plunge'))[0].minutes, 5);
  assert.equal(timedRows(undefined, [{ minutes: 3 }], startFor('cold-plunge'))[0].minutes, 3);
});
