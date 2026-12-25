/// <reference types="node" />
/**
 * Node unit test for workout/log-bar-rules.ts (GYM-250): the pinned logger's set line, Log set, and when it shows.
 * Run with scripts/check-stats-server.py.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { PlannedSet } from '@/state/today-workout';

import { logUpNext, setsMostlyOut, upNextLine, type SetsPlace } from './log-bar-rules';

const row = (weight: number, reps: number, done = false, half = false): PlannedSet => ({ weight, reps, done, half }) as PlannedSet;

test('the up next set is the first one not done, with its weight and reps', () => {
  const rows = [row(135, 8, true), row(135, 8), row(145, 6), row(155, 4)];
  assert.deepEqual(upNextLine(rows, 'lb'), { index: 1, setName: 'Set 2 of 4', numbers: '135 lb × 8' });
  assert.equal(upNextLine([row(62.5, 10)], 'kg')?.numbers, '62.5 kg × 10');
  assert.equal(upNextLine([row(0, 12)], 'lb')?.numbers, 'Bodyweight × 12');
  assert.equal(upNextLine([row(100, 5, true), row(100, 3, false, true)], 'lb')?.setName, 'Set 2 of 2, half set');
});

test('every set done: no up next line, and Log set changes nothing', () => {
  const rows = [row(135, 8, true), row(135, 8, true)];
  assert.equal(upNextLine(rows, 'lb'), null);
  assert.equal(logUpNext(rows), rows);
});

test('Log set checks off only the up next set and keeps its numbers', () => {
  const rows = [row(135, 8, true), row(135, 8), row(145, 6)];
  const after = logUpNext(rows);
  assert.deepEqual(after.map((r) => r.done), [true, true, false]);
  assert.equal(after[1].weight, 135);
  assert.equal(after[1].reps, 8);
  assert.deepEqual(rows.map((r) => r.done), [true, false, false], 'the old rows are not changed');
  assert.equal(upNextLine(after, 'lb')?.setName, 'Set 3 of 3');
});

const place = (change: Partial<SetsPlace>): SetsPlace => ({ scrollY: 0, view: 700, contentY: 200, chips: 50, setsY: 600, setsHeight: 500, ...change });

test('the bar shows only while the Sets and reps card is mostly out of view', () => {
  // The card runs from 800 to 1300 in the scroll content; the view is 700 high with 50 px of chips pinned at the top.
  assert.equal(setsMostlyOut(place({ scrollY: 0 })), true, 'below the screen at the top of the page');
  assert.equal(setsMostlyOut(place({ scrollY: 300 })), true, 'only 200 px of the card in view');
  assert.equal(setsMostlyOut(place({ scrollY: 400 })), false, '300 px of the card in view');
  assert.equal(setsMostlyOut(place({ scrollY: 900 })), false, '350 px in view under the chips');
  assert.equal(setsMostlyOut(place({ scrollY: 1100 })), true, 'scrolled past: 150 px left under the chips');
  assert.equal(setsMostlyOut(place({ scrollY: 3000 })), true, 'down at the comments');
});

test('a short card counts as in view once all of it shows, and nothing shows before the page is measured', () => {
  assert.equal(setsMostlyOut(place({ setsHeight: 100, scrollY: 250 })), false, 'all 100 px in view');
  assert.equal(setsMostlyOut(place({ setsHeight: 100, scrollY: 150 })), true, 'half of it in view');
  assert.equal(setsMostlyOut(place({ setsHeight: 0, scrollY: 3000 })), false);
  assert.equal(setsMostlyOut(place({ view: 0, scrollY: 3000 })), false);
});
