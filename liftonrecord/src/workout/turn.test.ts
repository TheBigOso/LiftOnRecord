/// <reference types="node" />
/**
 * Unit test for the drag-to-turn maths of the 3D model (GYM-52.1, src/workout/turn.ts). Run from liftonrecord/ with
 * python3 scripts/check-model-turn.py (compiles it to plain JavaScript and runs it 10 times, per GYM-100).
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { cameraYaw, DEGREES_PER_BOX_WIDTH, DRAG_START, isDrag, nearestView, TILT_LIMITS, tiltAfterDrag, tiltText, turnAfterDrag, turnText, wrapTurn } from './turn';

test('wrapTurn keeps every angle above -180 and up to 180', () => {
  assert.equal(wrapTurn(0), 0);
  assert.equal(wrapTurn(45), 45);
  assert.equal(wrapTurn(180), 180);
  assert.equal(wrapTurn(-180), 180);
  assert.equal(wrapTurn(181), -179);
  assert.equal(wrapTurn(-181), 179);
  assert.equal(wrapTurn(360), 0);
  assert.equal(wrapTurn(-360), 0);
  assert.equal(wrapTurn(725), 5);
  assert.equal(wrapTurn(-725), -5);
  for (let a = -2000; a <= 2000; a += 7.5) {
    const w = wrapTurn(a);
    assert.ok(w > -180 && w <= 180, `${a} wrapped to ${w}`);
    const rest = (((a - w) % 360) + 360) % 360;
    assert.ok(rest < 1e-9 || 360 - rest < 1e-9, `${a} and ${w} are not the same direction`);
  }
});

test('wrapTurn never gives -0 or NaN', () => {
  assert.ok(Object.is(wrapTurn(-0), 0));
  assert.ok(Object.is(wrapTurn(-360), 0));
  assert.equal(wrapTurn(Number.NaN), 0);
  assert.equal(wrapTurn(Number.POSITIVE_INFINITY), 0);
});

test('only a sideways move bigger than the start distance is a turn; up and down scrolls the page', () => {
  assert.equal(isDrag(0, 0), false);
  assert.equal(isDrag(DRAG_START - 1, 0), false, 'a tiny move is a tap');
  assert.equal(isDrag(0, DRAG_START - 1), false, 'a tiny move is a tap');
  for (const [dx, dy] of [[DRAG_START, 0], [-DRAG_START, 0], [0, DRAG_START], [0, -DRAG_START], [20, 20]]) assert.equal(isDrag(dx, dy), true);
});

test('a drag across the whole box turns the model once around, both ways', () => {
  const width = 360;
  assert.equal(DEGREES_PER_BOX_WIDTH, 360);
  assert.equal(turnAfterDrag(0, width, width), 0, 'a full width is a full turn, back to straight on');
  assert.equal(turnAfterDrag(0, width / 2, width), 180);
  assert.equal(turnAfterDrag(0, width / 4, width), 90);
  assert.equal(turnAfterDrag(0, -width / 4, width), -90);
  assert.equal(turnAfterDrag(90, width / 4, width), 180);
  assert.equal(turnAfterDrag(170, width / 18, width), -170, 'past 180 it keeps going round');
  assert.equal(turnAfterDrag(-170, -width / 18, width), 170);
  assert.equal(turnAfterDrag(30, 0, width), 30, 'no move keeps the turn');
});

test('every angle all the way round can be reached by dragging', () => {
  const width = 400;
  const seen = new Set<number>();
  for (let dx = -width; dx <= width; dx += 1) seen.add(Math.round(turnAfterDrag(0, dx, width)));
  for (let a = -179; a <= 180; a++) assert.ok(seen.has(a), `${a} degrees cannot be reached`);
});

test('the turn rate follows the box width (the same drag share turns the same on phone, tablet and computer)', () => {
  for (const width of [320, 358, 700, 1000]) assert.equal(turnAfterDrag(0, width / 8, width), 45);
  // A box that has not been measured yet (width 0) never divides by zero.
  assert.ok(Number.isFinite(turnAfterDrag(0, 10, 0)));
});

test('the camera goes round the opposite way to the drag, so the model follows the finger', () => {
  assert.equal(cameraYaw(0, 0), 0);
  assert.equal(cameraYaw(0, 45), -45);
  assert.equal(cameraYaw(90, 90), 0);
  assert.equal(cameraYaw(180, -30), 210);
  assert.equal(cameraYaw(0, 405), -45, 'the turn is wrapped first');
});

test('the status line says how far the model is turned', () => {
  assert.equal(turnText(0), '');
  assert.equal(turnText(0.4), '', 'less than half a degree reads as straight on');
  assert.equal(turnText(-0.4), '');
  assert.equal(turnText(45), 'turned 45° right');
  assert.equal(turnText(-90), 'turned 90° left');
  assert.equal(turnText(179.6), 'turned 180°');
  assert.equal(turnText(-179.6), 'turned 180°');
  assert.equal(turnText(360), '');
});

test('the see-through parts follow the library view nearest to where the camera is turned', () => {
  const views = { front: { yaw: 20 }, side: { yaw: 90 }, back: { yaw: 200 } };
  const order = ['front', 'side', 'back'] as const;
  assert.equal(nearestView(20, views, order), 'front');
  assert.equal(nearestView(cameraYaw(20, 0), views, order), 'front', 'not turned: the picked view');
  assert.equal(nearestView(cameraYaw(20, -70), views, order), 'side', 'turned round to the side');
  assert.equal(nearestView(cameraYaw(20, -180), views, order), 'back', 'turned round to the back');
  assert.equal(nearestView(-150, views, order), 'back', 'the short way round across 180');
  assert.equal(nearestView(55, views, order), 'front', 'a tie goes to the first');
});

test('dragging up or down tilts the model between the limits (GYM-398)', () => {
  const width = 360;
  assert.equal(tiltAfterDrag(0, 0, width, 8), 0, 'no move keeps the view');
  assert.equal(tiltAfterDrag(0, 60, width, 8), 30, 'down looks from above');
  assert.equal(tiltAfterDrag(0, -40, width, 8), -20, 'up looks from below');
  assert.equal(tiltAfterDrag(30, -60, width, 8), 0, 'and back');
  for (const pitch of [0, 8, 20, 60]) {
    assert.equal(pitch + tiltAfterDrag(0, 5000, width, pitch), TILT_LIMITS.high, 'never past the top');
    assert.equal(pitch + tiltAfterDrag(0, -5000, width, pitch), TILT_LIMITS.low, 'never far under');
  }
  assert.ok(Number.isFinite(tiltAfterDrag(0, 10, 0, 8)));
});

test('the status line says the tilt (GYM-398)', () => {
  assert.equal(tiltText(0, 8), '');
  assert.equal(tiltText(0.3, 8), '');
  assert.equal(tiltText(37, 8), 'seen 45° from above');
  assert.equal(tiltText(-23, 8), 'seen 15° from below');
  assert.equal(tiltText(-8, 8), 'seen straight on');
});
