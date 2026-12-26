import assert from 'node:assert/strict';
import { test } from 'node:test';

import { dayAfterPicks } from './groups';

test('GYM-348: a picked exercise brings its muscle group into the day, and takes it out again', () => {
  const added = dayAfterPicks(['Shoulders'], [], { Shoulders: 1, Chest: 1 });
  assert.deepEqual(added, { selected: ['Shoulders', 'Chest'], joined: ['Chest'] });
  assert.deepEqual(dayAfterPicks(added.selected, added.joined, { Shoulders: 1 }), { selected: ['Shoulders'], joined: [] });
});

test('GYM-348: a group stays while one of its exercises is still picked', () => {
  assert.deepEqual(dayAfterPicks(['Shoulders', 'Chest'], ['Chest'], { Chest: 1 }), { selected: ['Shoulders', 'Chest'], joined: ['Chest'] });
});

test('GYM-348: a group the person chose never leaves by itself', () => {
  assert.deepEqual(dayAfterPicks(['Shoulders', 'Chest'], [], {}), { selected: ['Shoulders', 'Chest'], joined: [] });
});

test('GYM-348: a group taken off the day by hand comes back with the next pick', () => {
  assert.deepEqual(dayAfterPicks(['Shoulders'], ['Chest'], { Chest: 2 }), { selected: ['Shoulders', 'Chest'], joined: ['Chest'] });
});
