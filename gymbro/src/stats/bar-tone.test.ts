/// <reference types="node" />
/**
 * Node unit test for the newest-bar highlight (GYM-33.2). Run with scripts/check-stats-server.py.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { barTones, olderBarColor, showsLatestSplit, spokenWithTone } from './bar-tone';

test('without the highlight every bar stays orange', () => {
  assert.deepEqual(barTones(3, false), ['latest', 'latest', 'latest']);
  assert.equal(showsLatestSplit(3, false), false);
});

test('with the highlight only the last (newest) bar is orange', () => {
  assert.deepEqual(barTones(4, true), ['older', 'older', 'older', 'latest']);
  assert.deepEqual(barTones(2, true), ['older', 'latest']);
  assert.equal(showsLatestSplit(2, true), true);
});

test('one bar is the newest, so it stays orange and there is no split', () => {
  assert.deepEqual(barTones(1, true), ['latest']);
  assert.equal(showsLatestSplit(1, true), false);
});

test('no bars gives no tones', () => {
  assert.deepEqual(barTones(0, true), []);
  assert.deepEqual(barTones(-1, true), []);
  assert.equal(showsLatestSplit(0, true), false);
});

test('the newest bar says "newest" to a screen reader only when the split shows', () => {
  assert.equal(spokenWithTone('Dec 11: 160 lb for 6 reps', 'latest', true), 'Dec 11: 160 lb for 6 reps, newest');
  assert.equal(spokenWithTone('Dec 10: 154.3 lb for 8 reps', 'older', true), 'Dec 10: 154.3 lb for 8 reps');
  assert.equal(spokenWithTone('Dec 11: 160 lb for 6 reps', 'latest', false), 'Dec 11: 160 lb for 6 reps');
});

test('the older grey has at least 3 to 1 contrast against the card', () => {
  const lum = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (lum(olderBarColor) + 0.05) / (lum('#121212') + 0.05);
  assert.ok(ratio >= 3, `contrast ${ratio.toFixed(2)}`);
});
