import assert from 'node:assert/strict';
import { test } from 'node:test';

import { newPicks } from './new-picks';

test('only what was picked since is new, in the order picked (GYM-386)', () => {
  assert.deepEqual(newPicks(['press', 'row', 'curl', 'dip'], ['press', 'row']), ['curl', 'dip']);
});

test('unchecking the new pick leaves nothing new', () => {
  assert.deepEqual(newPicks(['press', 'row'], ['press', 'row']), []);
});

test("rechecking one of the workout's own does not make it new", () => {
  assert.deepEqual(newPicks(['row', 'press'], ['press', 'row']), []);
});

test('nothing changed by hand yet: nothing is new', () => {
  assert.deepEqual(newPicks(['press'], null), []);
});
