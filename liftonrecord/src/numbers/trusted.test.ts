/// <reference types="node" />
/** Node unit test for GYM-917: the decimal comma in every number box, and when a weight is asked about. */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { parseMinutes } from '../exercises/timed';
import { parseWeight as parseBodyWeight } from '../profile/units';
import { parseCount, parseReps, parseWeight } from '../workout/sets';

import { isOdd, normalizeDecimal, setWeightQuestion, weighInQuestion } from './trusted';

test('a decimal comma is a point, a thousands comma is dropped', () => {
  for (const [typed, read] of [['62,5', '62.5'], [' 62,5 ', '62.5'], [',5', '.5'], ['62,', '62'], ['62,55', '62.55'], ['1,000', '1000'], ['1,234.5', '1234.5'], ['62.5', '62.5'], ['6,2,5', '6,2,5']]) assert.equal(normalizeDecimal(typed), read);
});

test('"62,5" is 62.5 in every box', () => {
  assert.deepEqual(parseWeight('62,5', 'kg'), { value: 62.5 });
  assert.deepEqual(parseWeight('1,550', 'lb'), { value: 1550 });
  assert.deepEqual(parseWeight('62.5', 'kg'), { value: 62.5 });
  assert.ok('error' in parseWeight('62,55', 'kg')!, 'refused, not 6255');
  assert.equal(parseWeight(',', 'kg'), null);
  assert.deepEqual(parseReps('8,5'), { value: 8.5 });
  assert.deepEqual(parseCount('4,5'), { value: 4.5 });
  assert.deepEqual(parseMinutes('22,5'), { value: 22.5 });
  assert.deepEqual(parseBodyWeight('62,5', 'kg'), { unit: 'kg', value: 62.5 });
  assert.equal(parseBodyWeight('6,2,5', 'kg'), null);
});

test('only more than 15 percent off is odd', () => {
  for (const next of [100, 115, 85, 0]) assert.equal(isOdd(100, next), false, String(next));
  for (const next of [115.1, 84.9, 1000, 10]) assert.equal(isOdd(100, next), true, String(next));
  assert.equal(isOdd(0, 50), false);
  assert.equal(isOdd(undefined, 50), false);
});

test('the set question', () => {
  assert.equal(setWeightQuestion(155, 1550, 'lb'), '1,550 lb is 900% more than last time, 155 lb. Keep it?');
  assert.equal(setWeightQuestion(155, 15.5, 'lb'), '15.5 lb is 90% less than last time, 155 lb. Keep it?');
  assert.equal(setWeightQuestion(155, 165, 'lb'), null);
  assert.equal(setWeightQuestion(undefined, 165, 'lb'), null);
  assert.equal(setWeightQuestion(135, 185, 'lb', [180]), null, 'a set today was already at this level');
  assert.ok(setWeightQuestion(135, 1850, 'lb', [185]));
});

test('the weigh-in question', () => {
  assert.equal(weighInQuestion(78, 7.8, 'kg'), '7.8 kg is 90% less than your last weigh-in, 78 kg. Save it?');
  assert.equal(weighInQuestion(78, 77.4, 'kg'), null);
  assert.equal(weighInQuestion(undefined, 7.8, 'kg'), null);
});
