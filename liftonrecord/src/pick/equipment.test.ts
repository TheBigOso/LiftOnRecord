import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { equipmentFilters, equipmentNames, equipmentOf } from './equipment';

const sorted: Record<string, number[]> = JSON.parse(readFileSync('src/data/exercise-groups.json', 'utf8'));
const uses = (id: string) => equipmentOf(sorted[id].slice(1)).uses.map((index) => equipmentNames[index]);

test('every filter finds exercises, and no filter is listed twice (GYM-442)', () => {
  const found = new Set(Object.keys(sorted).flatMap(uses));
  for (const name of equipmentFilters) assert.ok(found.has(name), `${name} finds nothing`);
  assert.equal(new Set(equipmentFilters).size, equipmentFilters.length);
});

test('every kind but Other has a filter, and every number in the data has a name', () => {
  assert.deepEqual(equipmentNames.filter((name) => !equipmentFilters.includes(name)), ['Other']);
  for (const [id, row] of Object.entries(sorted)) {
    assert.ok(row.slice(1).every((index) => equipmentNames[index]), `${id} has an unknown number`);
    assert.equal(new Set(row.slice(1)).size, row.length - 1, `${id} lists a kind twice`);
  }
});

test('an exercise that needs two things is under both', () => {
  assert.deepEqual(uses('barbell-front-squat-with-chains'), ['Barbell', 'Chains']);
});

test('the exact kind is shown in place of Other', () => {
  assert.deepEqual(equipmentOf([5, 6]), { equipment: 6, uses: [6] });
  assert.deepEqual(equipmentOf([5]), { equipment: 5, uses: [5] });
  assert.deepEqual(equipmentOf([0, 14]), { equipment: 0, uses: [0, 14] });
});

test('plates that load a bar or a machine are not a plate exercise', () => {
  assert.ok(!uses('barbell-full-clean').includes('Weight plate'));
});
