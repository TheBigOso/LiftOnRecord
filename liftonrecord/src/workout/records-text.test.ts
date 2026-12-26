/// <reference types="node" />
/**
 * Node unit test for workout/records-text.ts (wave 3 fixes, GYM-226): the record message words and order. Run with
 * scripts/check-stats-server.py.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { biggestFirst, moreLine, recordLine, type BeatenRecord } from './records-text';

const r = (kind: string, scope: string, value: number, previousBest: number | null, unit: 'lb' | 'kg' = 'lb'): BeatenRecord => ({ kind, scope, value, previousBest, unit });

test('the biggest record comes first: best ever before 90 days, heaviest before the rest', () => {
  const sorted = biggestFirst([r('most_volume', '90_days', 2000, 1800), r('heaviest_for_reps', 'best_ever', 225, 215), r('heaviest', '90_days', 225, 220), r('heaviest', 'best_ever', 225, 215)]);
  assert.deepEqual(
    sorted.map((x) => `${x.scope}/${x.kind}`),
    ['best_ever/heaviest', 'best_ever/heaviest_for_reps', '90_days/heaviest', '90_days/most_volume']
  );
});

test('each record is named with its level, kind, value and the old best', () => {
  assert.equal(recordLine(r('heaviest', 'best_ever', 225, 215)), 'New record for you: heaviest weight, 225 lb (was 215 lb).');
  assert.equal(recordLine(r('heaviest_for_reps', '90_days', 102.5, 100, 'kg')), 'New 90 day record: heaviest weight for these reps, 102.5 kg (was 100 kg).');
  assert.equal(recordLine(r('most_volume', 'best_ever', 2250, 2000)), 'New record for you: most weight in one set, 2,250 lb (was 2,000 lb).');
  assert.equal(recordLine(r('heaviest', 'best_ever', 135.04, null)), 'New record for you: heaviest weight, 135 lb.');
});

test('the more line counts the records after the first', () => {
  assert.equal(moreLine(1), '');
  assert.equal(moreLine(0), '');
  assert.equal(moreLine(2), 'Plus 1 more record');
  assert.equal(moreLine(4), 'Plus 3 more records');
});
