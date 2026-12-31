import assert from 'node:assert/strict';
import { test } from 'node:test';

import { dayAfterChecks, dayAfterPicks, allOn, dayLine, muscleGroups } from './groups';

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

test('GYM-372: unchecking a muscle takes it off the day, and checking it again puts it back', () => {
  const off = dayAfterChecks(['Back', 'Chest'], ['Back', 'Chest'], ['Back'], [], {});
  assert.deepEqual(off, { selected: ['Back'], takenOff: ['Chest'] });
  assert.deepEqual(dayAfterChecks(off.selected, ['Back'], ['Back', 'Chest'], off.takenOff, {}), { selected: ['Back', 'Chest'], takenOff: [] });
});

test('GYM-372: a muscle with a picked exercise stays, and one that was never in the day is only listed', () => {
  assert.deepEqual(dayAfterChecks(['Chest'], ['Chest'], [], [], { Chest: 1 }), { selected: ['Chest'], takenOff: [] });
  assert.deepEqual(dayAfterChecks(['Chest'], ['Chest'], ['Chest', 'Legs'], [], {}), { selected: ['Chest'], takenOff: [] });
});

test('GYM-396: All is on until a group is picked, off with some, and on again with all nine', () => {
  assert.equal(allOn([]), true);
  assert.equal(allOn([], true), false);
  assert.equal(allOn(['Legs']), false);
  assert.equal(allOn(['Yoga']), false);
  assert.equal(allOn(muscleGroups.slice(1)), false);
  assert.equal(allOn([...muscleGroups].reverse()), true);
  assert.equal(dayLine([...muscleGroups]), 'All muscle groups');
  assert.equal(dayLine(['Chest', 'Back']), 'Chest and Back');
});
