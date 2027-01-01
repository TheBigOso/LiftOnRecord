/// <reference types="node" />
/**
 * Node unit test for workout/past-workout.ts (GYM-912): fixing a finished workout's sets, and a workout for a missed day.
 * Run with scripts/check-past-workouts.py.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { anySet, draftOf, fixedWorkout, newDraft, noonOn, readDraft, withSet, type DraftExercise } from './past-workout';

const number = (typed: string) => (typed === '' ? null : /^\d+(\.\d)?$/.test(typed) ? { value: Number(typed) } : { error: 'No.' });
const parse = { weight: number, reps: number, minutes: number };
const row = (weight: number, reps = 8, done = true) => ({ weight, reps, done });
const groupOf = (id: string) => ({ press: 'Chest', fly: 'Chest', curl: 'Arms', swim: 'Cardio' })[id];
const done = {
  name: 'Push', finishedAt: 5, groups: ['Chest', 'Arms'],
  exercises: [
    { id: 'press', name: 'Press', sets: [row(100), row(105, 8, false), row(110)] },
    { id: 'curl', name: 'Curl', sets: [row(20)] },
  ],
};
const typed = (draft: DraftExercise[], at: number, set: number, change: object) =>
  draft.map((exercise, i) => (i === at ? { ...exercise, sets: exercise.sets.map((one, j) => (j === set ? { ...one, ...change } : one)) } : exercise));
const read = (draft: DraftExercise[]) => {
  const got = readDraft(draft, parse);
  assert.ok('exercises' in got, JSON.stringify(got));
  return got.exercises;
};

test('nothing changed gives the same workout back', () => {
  assert.equal(fixedWorkout(done, read(draftOf(done)), groupOf), done);
});

test('a weight and reps change, the unchecked set and everything else stay', () => {
  const next = fixedWorkout(done, read(typed(draftOf(done), 0, 1, { weight: '115', reps: '6' })), groupOf);
  assert.deepEqual(next.exercises[0].sets, [row(100), row(115, 6), row(105, 8, false)]);
  assert.equal(next.exercises[1], done.exercises[1]);
  assert.deepEqual([next.name, next.finishedAt, next.groups], ['Push', 5, ['Chest', 'Arms']]);
  assert.equal(done.exercises[0].sets[2].weight, 110, 'the old copy was changed');
});

test('numbers left alone stay exact', () => {
  const exact = { ...done, exercises: [{ id: 'press', name: 'Press', sets: [row(61.23), row(50)] }] };
  const next = read(typed(draftOf(exact), 0, 1, { weight: '55' }));
  assert.deepEqual(next[0].sets, [row(61.23), row(55)]);
});

test('add a set: one never checked off first, then like the last one, and a half set stays last', () => {
  const [press] = draftOf(done);
  const once = withSet(press);
  assert.deepEqual(once.sets.map((set) => set.weight), ['100', '110', '105']);
  assert.equal(once.left.length, 0);
  assert.deepEqual(withSet(once).sets.map((set) => set.weight), ['100', '110', '105', '105']);
  const half = draftOf({ groups: [], exercises: [{ id: 'fly', name: 'Fly', sets: [row(50), { ...row(40), half: true }] }] })[0];
  const sets = read([withSet(half)])[0].sets;
  assert.deepEqual(sets.map((set) => [set.weight, !!set.half]), [[50, false], [50, false], [40, true]]);
  assert.ok(sets.every((set) => set.done));
});

test('more than 10 sets are all kept', () => {
  const many = { groups: ['Chest'], exercises: [{ id: 'press', name: 'Press', sets: Array.from({ length: 14 }, (_, i) => row(100 + i)) }] };
  assert.equal(read(typed(draftOf(many), 0, 0, { weight: '90' }))[0].sets.length, 14);
});

test('an exercise with its last set removed goes, and its muscle group with it', () => {
  const draft = draftOf(done).map((exercise, i) => (i === 1 ? { ...exercise, sets: [] } : exercise));
  const next = fixedWorkout(done, read(draft), groupOf);
  assert.deepEqual([next.exercises.map((exercise) => exercise.id), next.groups], [['press'], ['Chest']]);
});

test('an exercise never checked off stays as it was', () => {
  const left = { groups: ['Chest', 'Arms'], exercises: [done.exercises[0], { id: 'curl', name: 'Curl', sets: [row(20, 8, false)] }] };
  const next = read(typed(draftOf(left), 0, 0, { weight: '90' }));
  assert.equal(next[1], left.exercises[1]);
});

test('a number that cannot be read is pointed at, never swapped for the old one', () => {
  assert.deepEqual(readDraft(typed(draftOf(done), 1, 0, { reps: '8..' }), parse), { problem: { exercise: 1, set: 0, box: 'reps', text: 'No.' } });
  const got = readDraft(typed(draftOf(done), 0, 1, { weight: '' }), parse);
  assert.ok('problem' in got && got.problem.box === 'weight' && /bodyweight/.test(got.problem.text));
});

test('a new exercise: last time fills it in, and with no last time the weight must be typed', () => {
  assert.deepEqual(read([newDraft('press', 'Press', [row(100, 8, false)], true)]), [{ id: 'press', name: 'Press', sets: [row(100)] }]);
  assert.ok('problem' in readDraft([newDraft('press', 'Press', [row(0, 10, false)], false)], parse));
});

test('a time keeps its minutes and no weight', () => {
  const swim = newDraft('swim', 'Swim', [{ weight: 0, reps: 0, minutes: 30, done: false }], false);
  assert.deepEqual(read(typed([swim], 0, 0, { minutes: '45' }))[0].sets, [{ weight: 0, reps: 0, minutes: 45, done: true }]);
});

test('no set at all is told apart', () => {
  assert.equal(anySet([]), false);
  assert.equal(anySet([{ id: 'curl', name: 'Curl', sets: [row(20, 8, false)] }]), false);
  assert.equal(anySet(done.exercises), true);
});

test('a missed day gets noon on that day, and a moment later when that is taken', () => {
  for (const day of ['2026-03-08', '2026-11-01', '2026-12-30']) {
    const at = noonOn(day, []);
    const was = new Date(at);
    assert.equal(`${was.getFullYear()}-${String(was.getMonth() + 1).padStart(2, '0')}-${String(was.getDate()).padStart(2, '0')} ${was.getHours()}`, `${day} 12`);
    assert.equal(noonOn(day, [at, at + 1]), at + 2);
  }
});
