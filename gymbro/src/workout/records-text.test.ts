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

test('GYM-915: the four record kinds come in order and read in plain words', () => {
  const sorted = biggestFirst([
    r('most_volume', 'best_ever', 2000, 1800),
    r('best_one_rep_max', 'best_ever', 247.5, 240),
    { kind: 'most_reps_at_weight', scope: 'best_ever', value: 10, previousBest: 8, unit: 'reps' },
    r('heaviest', '90_days', 225, 220),
    r('heaviest', 'best_ever', 225, 215),
  ]);
  assert.deepEqual(
    sorted.map((x) => `${x.scope}/${x.kind}`),
    ['best_ever/heaviest', 'best_ever/most_reps_at_weight', 'best_ever/best_one_rep_max', 'best_ever/most_volume', '90_days/heaviest']
  );
  assert.equal(
    recordLine({ kind: 'most_reps_at_weight', scope: 'best_ever', value: 10, previousBest: 8, unit: 'reps' }),
    'New record for you: most reps at this weight, 10 reps (was 8 reps).'
  );
  assert.equal(
    recordLine({ kind: 'most_reps_at_weight', scope: '90_days', value: 2, previousBest: 1, unit: 'reps' }),
    'New 90 day record: most reps at this weight, 2 reps (was 1 rep).'
  );
  assert.equal(recordLine(r('best_one_rep_max', 'best_ever', 247.5, 240)), 'New record for you: best estimated one-rep max, 247.5 lb (was 240 lb).');
  assert.equal(recordLine(r('most_volume', '90_days', 1350, 1080)), 'New 90 day record: most weight in one set, 1,350 lb (was 1,080 lb).');
});

test('the more line counts the records after the first', () => {
  assert.equal(moreLine(1), '');
  assert.equal(moreLine(0), '');
  assert.equal(moreLine(2), 'Plus 1 more record');
  assert.equal(moreLine(4), 'Plus 3 more records');
});
