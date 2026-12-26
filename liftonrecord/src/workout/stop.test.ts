/// <reference types="node" />
/**
 * Node unit test for workout/stop.ts (GYM-92.2): Stop workout keeps the sets already checked off for Stats.
 * Run with scripts/check-stats-server.py.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { savedSetCount, stopMessage, stoppedWorkout, type StopInput } from './stop';

const groups: Record<string, string> = { bench: 'Chest', fly: 'Chest', row: 'Back', curl: 'Arms' };
const base = (change: Partial<StopInput> = {}): StopInput => ({
  sets: {},
  picked: [],
  swappedOut: [],
  name: '',
  startedAt: 1000,
  at: 61000,
  how: 'stopped',
  nameOf: (id) => id.toUpperCase(),
  groupOf: (id) => groups[id],
  ...change,
});
const row = (weight: number, reps: number, done: boolean, half?: boolean) => ({ weight, reps, done, ...(half ? { half: true } : {}) });

test('only the checked sets are kept, in the order picked, with their weights and reps', () => {
  const workout = stoppedWorkout(
    base({
      picked: ['bench', 'row', 'fly'],
      sets: {
        bench: [row(135, 10, true), row(145, 8, true), row(155, 6, false)],
        row: [row(100, 10, false)],
        fly: [row(30, 12, true)],
      },
    })
  );
  assert.ok(workout);
  assert.deepEqual(
    workout.exercises.map((e) => [e.id, e.name, e.sets]),
    [
      ['bench', 'BENCH', [row(135, 10, true), row(145, 8, true)]],
      ['fly', 'FLY', [row(30, 12, true)]],
    ]
  );
  assert.equal(savedSetCount(workout), 3);
});

test('nothing checked off saves nothing', () => {
  assert.equal(stoppedWorkout(base({ picked: ['bench'], sets: { bench: [row(135, 10, false)] } })), null);
  assert.equal(stoppedWorkout(base({ picked: ['bench'] })), null);
  assert.equal(stoppedWorkout(base()), null);
  assert.equal(savedSetCount(null), 0);
});

test('groups come from the exercises that were saved, not from the ones with nothing checked', () => {
  const workout = stoppedWorkout(base({ picked: ['bench', 'row'], sets: { bench: [row(135, 10, true)], row: [row(100, 10, false)] } }));
  assert.deepEqual(workout?.groups, ['Chest']);
});

test('a swapped-out exercise adds its checked sets after the picks and is marked swapped out', () => {
  const workout = stoppedWorkout(
    base({ picked: ['bench'], swappedOut: ['curl', 'bench'], sets: { bench: [row(135, 10, true)], curl: [row(25, 12, true), row(25, 12, false)] } })
  );
  assert.deepEqual(
    workout?.exercises.map((e) => [e.id, e.sets.length, e.swappedOut === true]),
    [
      ['bench', 1, false],
      ['curl', 1, true],
    ]
  );
  assert.deepEqual(workout?.groups, ['Chest', 'Arms']);
});

test('a checked half set is kept as a half set', () => {
  const workout = stoppedWorkout(base({ picked: ['bench'], sets: { bench: [row(135, 10, true), row(135, 5, true, true)] } }));
  assert.deepEqual(workout?.exercises[0].sets, [row(135, 10, true), row(135, 5, true, true)]);
});

test('the saved sets are copies, so later edits to the workout do not change Stats', () => {
  const sets = { bench: [row(135, 10, true)] };
  const workout = stoppedWorkout(base({ picked: ['bench'], sets }));
  sets.bench[0].weight = 999;
  assert.equal(workout?.exercises[0].sets[0].weight, 135);
});

test('name, times and the stopped mark', () => {
  const stopped = stoppedWorkout(base({ name: 'Leg day', picked: ['bench'], sets: { bench: [row(135, 10, true)] } }));
  assert.equal(stopped?.name, 'Leg day');
  assert.equal(stopped?.finishedAt, 61000);
  assert.equal(stopped?.startedAt, 1000);
  assert.equal(stopped?.stopped, true);
  const finished = stoppedWorkout(base({ how: 'finished', startedAt: 0, picked: ['bench'], sets: { bench: [row(135, 10, true)] } }));
  assert.equal(finished?.stopped, undefined);
  assert.equal('startedAt' in (finished ?? {}), false, 'no start time is saved when it is unknown');
});

test('the message says the workout was stopped and how many sets were saved', () => {
  assert.equal(stopMessage('stopped', 3), 'Workout stopped. 3 checked sets saved to Stats.');
  assert.equal(stopMessage('stopped', 1), 'Workout stopped. 1 checked set saved to Stats.');
  assert.equal(stopMessage('stopped', 0), 'Workout stopped. No sets were checked off, so nothing was saved.');
  assert.equal(stopMessage('finished', 2), 'Workout finished. 2 checked sets saved to Stats.');
});
