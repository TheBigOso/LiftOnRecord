/// <reference types="node" />
/** Node unit test for workout/workout-time.ts (GYM-473): the words of the timer. Run with scripts/check-workout-timer.py. */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { clockText, spokenTime } from './workout-time';

const s = 1000;
const m = 60 * s;
const h = 60 * m;

test('the timer shows minutes and seconds, and hours from one hour on', () => {
  assert.equal(clockText(0), '0:00');
  assert.equal(clockText(999), '0:00');
  assert.equal(clockText(9 * m + 59 * s), '9:59');
  assert.equal(clockText(h - 1), '59:59');
  assert.equal(clockText(h), '1:00:00');
  assert.equal(clockText(h + 2 * m + 3 * s), '1:02:03');
  assert.equal(clockText(10 * h), '10:00:00');
});

test('it never goes below zero', () => {
  assert.equal(clockText(-5 * m), '0:00');
  assert.equal(spokenTime(-5 * m), '0 minutes');
});

test('a screen reader hears whole minutes', () => {
  assert.equal(spokenTime(m + 59 * s), '1 minute');
  assert.equal(spokenTime(42 * m), '42 minutes');
  assert.equal(spokenTime(h), '1 hour');
  assert.equal(spokenTime(2 * h + m), '2 hours 1 minute');
});
