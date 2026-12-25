/// <reference types="node" />
/**
 * Node unit test for workout/sheet-rules.ts (GYM-251): when Coach and Stats open as a sheet over a workout, the
 * sheet's names, where Show for starts and how wide the sheet is. Run with scripts/check-stats-server.py.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { closeLabel, opensAsSheet, sheetTitles, sheetWidth, statsFocusKey } from './sheet-rules';

test('the sheet opens only during a workout; outside one the screens open as before', () => {
  assert.equal(opensAsSheet(true), true);
  assert.equal(opensAsSheet(false), false);
});

test('the header and the Close button name the sheet', () => {
  assert.equal(sheetTitles.coach, 'AI coach');
  assert.equal(sheetTitles.stats, 'Your stats');
  assert.equal(closeLabel('coach'), 'Close AI coach and go back to your set');
  assert.equal(closeLabel('stats'), 'Close Your stats and go back to your set');
});

test('Show for starts on the exercise on the page only when the workout shown has it', () => {
  const keys = ['total', 'bench-press', 'incline-dumbbell-press'];
  assert.equal(statsFocusKey(keys, 'bench-press'), 'bench-press');
  assert.equal(statsFocusKey(keys, 'squat'), '');
  assert.equal(statsFocusKey(keys, undefined), '');
  assert.equal(statsFocusKey([], 'bench-press'), '');
});

test('phone fills the screen; tablet 480 and computer 560 side sheets', () => {
  const widths = { tablet: 480, desktop: 560 };
  assert.equal(sheetWidth('phone', widths), '100%');
  assert.equal(sheetWidth('tablet', widths), 480);
  assert.equal(sheetWidth('desktop', widths), 560);
});
