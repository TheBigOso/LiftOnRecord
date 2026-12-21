/// <reference types="node" />
/**
 * Node unit test for leaderboard/my-class.ts (wave 3 fixes, GYM-225): the weight class marked as yours. Run with
 * scripts/check-social-server.py.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { classFor, myClassFrom } from './my-class';

test('switch off keeps the stand-in body weight, whatever the server says', () => {
  assert.equal(myClassFrom(false, 196, undefined), 200);
  assert.equal(myClassFrom(false, 196, null), 200);
  assert.equal(myClassFrom(false, 196, { weight: 150, unit: 'lb' }), 200);
});

test('switch on uses the newest weigh-in, in pounds', () => {
  assert.equal(myClassFrom(true, 196, { weight: 181, unit: 'lb' }), 190);
  assert.equal(myClassFrom(true, 196, { weight: 190, unit: 'lb' }), 190);
  assert.equal(myClassFrom(true, 196, { weight: 82, unit: 'kg' }), 190);
  assert.equal(myClassFrom(true, 196, { weight: 90, unit: 'kg' }), 200);
  assert.equal(myClassFrom(true, 196, { weight: 40, unit: 'lb' }), 100, 'below the lightest class');
  assert.equal(myClassFrom(true, 196, { weight: 700, unit: 'lb' }), 500, 'above the heaviest class');
});

test('switch on with no weigh-in asks to log one; still reading marks nothing', () => {
  assert.equal(myClassFrom(true, 196, null), 'log-weight');
  assert.equal(myClassFrom(true, 196, { weight: 0, unit: 'lb' }), 'log-weight');
  assert.equal(myClassFrom(true, 196, undefined), null);
});

test('classes are named by their top weight', () => {
  assert.equal(classFor(180), 180);
  assert.equal(classFor(180.1), 190);
});
