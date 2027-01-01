import assert from 'node:assert/strict';
import { test } from 'node:test';

import { withoutSamples } from './samples';

const sets = (count: number, reps: number, weight: number) => Array.from({ length: count }, () => ({ weight, reps, done: false }));
const workout = (id: string, name: string, weight: number) => ({ id, name, groups: ['Chest'], savedOn: '2026-12-01', units: 'lb' as const, exercises: [{ id: 'barbell-bench-press', sets: sets(4, 8, weight) }] });
const samples = [workout('saved-push-day', 'Push day', 155), workout('saved-back-legs', '', 200)];
const lastDone = { 'saved-push-day': '2026-12-05' };

test('untouched samples go, the person’s own workouts stay', () => {
  const own = workout('mine', 'Push day', 155);
  const removed = [{ removedAt: 1, workout: workout('rw-1', 'Push day', 145) }, { removedAt: 2, workout: workout('old', 'Old', 50) }];
  const kept = withoutSamples({ saved: [own, ...samples], removed, lastDone: { ...lastDone, mine: '2026-12-30' } }, samples, lastDone);
  assert.deepEqual(kept.saved, [own]);
  assert.deepEqual(kept.removed.map((entry) => entry.workout.id), ['old']);
  assert.deepEqual(kept.lastDone, { mine: '2026-12-30' });
});

test('a sample that was renamed, edited or trained with stays', () => {
  const renamed = { ...samples[0], name: 'Monday push' };
  assert.deepEqual(withoutSamples({ saved: [renamed], removed: [], lastDone }, samples, lastDone).saved, [renamed]);
  const edited = workout('saved-push-day', 'Push day', 160);
  assert.deepEqual(withoutSamples({ saved: [edited], removed: [], lastDone }, samples, lastDone).saved, [edited]);
  const used = withoutSamples({ saved: samples, removed: [], lastDone: { 'saved-push-day': '2026-12-31' } }, samples, lastDone);
  assert.deepEqual(used.saved, [samples[0]]);
  assert.deepEqual(used.lastDone, { 'saved-push-day': '2026-12-31' });
});

test('nothing saved stays nothing saved', () => {
  assert.deepEqual(withoutSamples({ saved: [], removed: [], lastDone: {} }, samples, lastDone), { saved: [], removed: [], lastDone: {} });
});
