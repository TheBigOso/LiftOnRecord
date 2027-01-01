/// <reference types="node" />
/**
 * Node unit test for workout/change-exercise.ts (GYM-463): the right exercise takes over the wrong one's sets.
 * Run with scripts/check-change-exercise.py.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { changedFinished, changedGoing, joinedSets } from './change-exercise';

const row = (weight: number, done: boolean, half?: boolean) => ({ weight, reps: 8, done, ...(half ? { half } : {}) });
const none = () => [];
const groupOf = (id: string) => ({ press: 'Chest', fly: 'Chest', curl: 'Arms', row: 'Back' })[id];

test('every set moves with its weight, reps and check, in the same place', () => {
  const sets = { press: [row(100, true)], fly: [row(50, true), row(55, false)], curl: [row(20, false)] };
  const next = changedGoing({ picks: ['press', 'fly', 'curl'], sets, swappedOut: [] }, 'fly', 'row', none);
  assert.deepEqual(next, { picks: ['press', 'row', 'curl'], sets: { press: sets.press, curl: sets.curl, row: sets.fly } });
});

test('sets shown but never changed move too', () => {
  const next = changedGoing({ picks: ['fly'], sets: {}, swappedOut: [] }, 'fly', 'row', () => [row(40, false)]);
  assert.deepEqual(next, { picks: ['row'], sets: { row: [row(40, false)] } });
});

test('old sets of an exercise no longer in the workout do not come back', () => {
  const next = changedGoing({ picks: ['fly'], sets: { fly: [row(50, true)], row: [row(9, true)] }, swappedOut: [] }, 'fly', 'row', none);
  assert.deepEqual(next.sets, { row: [row(50, true)] });
});

test('already in the workout: the checked sets are put together, nothing checked is lost', () => {
  const sets = { press: [row(100, true), row(110, false)], fly: [row(50, true), row(55, false)] };
  const next = changedGoing({ picks: ['fly', 'press'], sets, swappedOut: [] }, 'fly', 'press', none);
  assert.deepEqual(next, { picks: ['press'], sets: { press: [row(100, true), row(50, true), row(110, false)] } });
});

test('the right one was swapped out earlier: its checked sets are kept', () => {
  const next = changedGoing({ picks: ['fly'], sets: { fly: [row(50, true)], row: [row(70, true)] }, swappedOut: ['row'] }, 'fly', 'row', none);
  assert.deepEqual(next, { picks: ['row'], sets: { row: [row(70, true), row(50, true)] } });
});

test('the row of a half set stays last', () => {
  assert.deepEqual(joinedSets([row(1, true), row(2, true, true)], [row(3, true)]).map((item) => item.weight), [1, 3, 2]);
});

const done = {
  name: 'Push', finishedAt: 5, groups: ['Chest', 'Arms'],
  exercises: [
    { id: 'press', name: 'Press', sets: [row(100, true)] },
    { id: 'curl', name: 'Curl', sets: [row(20, true)] },
  ],
};

test('a finished workout: the exercise, its name and the muscle groups change, the rest stays', () => {
  const next = changedFinished(done, 1, { id: 'row', name: 'Row' }, groupOf);
  assert.deepEqual(next, { ...done, groups: ['Chest', 'Back'], exercises: [done.exercises[0], { id: 'row', name: 'Row', sets: [row(20, true)] }] });
  assert.equal(done.exercises[1].id, 'curl', 'the old copy was changed');
});

test('a finished workout that has the right one already', () => {
  const next = changedFinished(done, 1, { id: 'press', name: 'Press' }, groupOf);
  assert.deepEqual(next.exercises, [{ id: 'press', name: 'Press', sets: [row(100, true), row(20, true)] }]);
  assert.deepEqual(next.groups, ['Chest']);
});

test('the same exercise, or one that is gone, changes nothing', () => {
  assert.equal(changedFinished(done, 0, { id: 'press', name: 'Press' }, groupOf), done);
  assert.equal(changedFinished(done, 7, { id: 'row', name: 'Row' }, groupOf), done);
});

test('a time still to do goes when one was logged (GYM-471)', () => {
  const time = (minutes: number, done: boolean) => ({ weight: 0, reps: 0, minutes, done });
  assert.deepEqual(joinedSets([time(30, false)], [time(20, true)]), [time(20, true)]);
  assert.deepEqual(joinedSets([time(30, false)], []), [time(30, false)]);
});
