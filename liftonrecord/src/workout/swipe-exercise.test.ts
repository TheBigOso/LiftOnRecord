import assert from 'node:assert/strict';
import test from 'node:test';

import { swipeOffset, swipeStarts, swipeStep, swipeTaken } from './swipe-exercise';

test('only a clearly sideways drag starts a swipe, so the page still scrolls', () => {
  assert.equal(swipeStarts(-20, 3), true);
  assert.equal(swipeStarts(20, -3), true);
  assert.equal(swipeStarts(-6, 0), false, 'a tap that slips a little');
  assert.equal(swipeStarts(-20, 15), true, 'a thumb that slants a little (GYM-381)');
  assert.equal(swipeStarts(-20, 19), false, 'a slanted scroll');
});

test('right to left is the next exercise, left to right the one before', () => {
  assert.equal(swipeStep(-120, -0.1, 390, 0, 3), 1);
  assert.equal(swipeStep(120, 0.1, 390, 1, 3), -1);
});

test('at the first and last exercise nothing opens and the page only tugs', () => {
  assert.equal(swipeStep(-200, -2, 390, 2, 3), 0);
  assert.equal(swipeStep(200, 2, 390, 0, 3), 0);
  assert.equal(swipeStep(-200, -2, 390, 0, 1), 0, 'a workout with one exercise');
  assert.equal(swipeOffset(-300, 2, 3), -36);
  assert.equal(swipeOffset(300, 0, 3), 36);
  assert.equal(swipeOffset(-300, 1, 3), -300, 'in the middle the page follows the finger');
});

test('a short slow drag stays, a short flick goes, and pulling back at the end stays', () => {
  assert.equal(swipeStep(-40, -0.1, 390, 0, 3), 0);
  assert.equal(swipeStep(-55, -0.1, 390, 0, 3), 1);
  assert.equal(swipeStep(-25, -0.3, 390, 0, 3), 1, 'a small quick flick (GYM-381)');
  assert.equal(swipeStep(-50, -0.9, 390, 0, 3), 1);
  assert.equal(swipeStep(-50, 0.9, 390, 0, 3), 0);
});

test('an exercise that is not in the workout does not swipe', () => {
  assert.equal(swipeStep(-200, -2, 390, -1, 3), 0);
});

test('a slanted swipe the page took for scrolling still counts, a scroll does not (GYM-381)', () => {
  assert.equal(swipeTaken(-14, 9, 0, 3), 1);
  assert.equal(swipeTaken(14, -9, 1, 3), -1);
  assert.equal(swipeTaken(-9, 14, 0, 3), 0, 'mostly up and down');
  assert.equal(swipeTaken(-4, 1, 0, 3), 0, 'hardly moved');
  assert.equal(swipeTaken(-40, 9, 2, 3), 0, 'the last exercise');
});
