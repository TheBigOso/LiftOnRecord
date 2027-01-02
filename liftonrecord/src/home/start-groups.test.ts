/** The muscle groups picking starts with (GYM-495). Run: node --test src/home/start-groups.test.ts */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { dayAtStart, dayOnOpen, sameAsStart, startGroupsFor, startGroupToggled } from './start-groups';

test('what is kept is made safe', () => {
  assert.equal(startGroupsFor(undefined), 'all');
  assert.equal(startGroupsFor('none'), 'none');
  assert.equal(startGroupsFor('Chest'), 'all');
  assert.deepEqual(startGroupsFor(['Yoga', 'Gone', 'Chest']), ['Chest', 'Yoga']);
  assert.equal(startGroupsFor(['Gone']), 'all');
  assert.equal(startGroupsFor([]), 'all');
});

test('tapping groups in the gear', () => {
  assert.deepEqual(startGroupToggled('all', 'Legs'), ['Legs']);
  assert.deepEqual(startGroupToggled('none', 'Legs'), ['Legs']);
  assert.deepEqual(startGroupToggled(['Legs'], 'Chest'), ['Chest', 'Legs']);
  assert.equal(startGroupToggled(['Legs'], 'Legs'), 'none');
});

test('the day at the start', () => {
  assert.deepEqual(dayAtStart('all'), { selectedGroups: [], groupsFromPicks: [], allOff: false });
  assert.deepEqual(dayAtStart('none'), { selectedGroups: [], groupsFromPicks: [], allOff: true });
  assert.deepEqual(dayAtStart(['Back']).selectedGroups, ['Back']);
  assert.equal(sameAsStart([], 'none'), true);
  assert.equal(sameAsStart(['Back', 'Chest'], ['Chest', 'Back']), true);
  assert.equal(sameAsStart(['Back'], 'all'), false);
});

test('the Muscle group page opens with nothing ticked', () => {
  const nothing = { selectedGroups: [], allOff: true };
  assert.deepEqual(dayOnOpen(nothing, 'all', false)?.allOff, false);
  assert.equal(dayOnOpen(nothing, 'none', false), null);
  assert.deepEqual(dayOnOpen(nothing, ['Back'], false)?.selectedGroups, ['Back']);
  assert.deepEqual(dayOnOpen(nothing, ['Back'], true), { allOff: false });
  // All chosen by hand stays, whatever the default is.
  assert.equal(dayOnOpen({ selectedGroups: [], allOff: false }, ['Back'], false), null);
});
