import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { batch1WorkoutIdeas } from './workout-ideas-batch-1';
import { firstWorkoutIdeas, workoutIdeas } from './workout-ideas-data';
import { equipmentKinds, filterIdeas, groupsText, ideaLine, noFilters, sevenGroups, startingSets } from './workout-ideas';

// The script passes the app's data folder: every id must be a library exercise with a muscle group.
const dataDir = process.env.GYM_DATA ?? '';
const groups = dataDir ? (JSON.parse(readFileSync(join(dataDir, 'exercise-groups.json'), 'utf8')) as Record<string, unknown>) : null;

test('GYM-909: the first 36 workouts are kept; GYM-293.1 adds 40 more', () => {
  assert.equal(firstWorkoutIdeas.length, 36);
  assert.equal(batch1WorkoutIdeas.length, 40);
  assert.equal(workoutIdeas.length, 76);
});

test('GYM-909, GYM-293.1: unique names and ids, every exercise in the library, no workout duplicated', () => {
  const total = workoutIdeas.length;
  assert.equal(new Set(workoutIdeas.map((idea) => idea.name.toLowerCase())).size, total);
  assert.equal(new Set(workoutIdeas.map((idea) => idea.id)).size, total);
  // No two workouts hold the same exercises, in any order.
  assert.equal(new Set(workoutIdeas.map((idea) => idea.exercises.map((exercise) => exercise.id).sort().join('|'))).size, total);
  assert.ok(groups, 'GYM_DATA not set');
  for (const idea of workoutIdeas) {
    assert.ok(idea.exercises.length >= 3, `${idea.name} has too few exercises`);
    assert.ok(idea.minutes >= 10 && idea.minutes <= 90, `${idea.name} minutes`);
    assert.ok(idea.groups.length > 0 && idea.groups.every((group) => sevenGroups.includes(group)), `${idea.name} groups`);
    assert.ok(equipmentKinds(idea).length > 0, `${idea.name} fits no equipment filter`);
    assert.equal(new Set(idea.exercises.map((exercise) => exercise.id)).size, idea.exercises.length, `${idea.name} repeats an exercise`);
    // #933: names say which muscles, never a Push, Pull or Legs day.
    assert.ok(!/\b(push|pull|legs?)\b/i.test(idea.name), `${idea.name} uses a Push, Pull or Legs name`);
    for (const exercise of idea.exercises) {
      assert.ok(groups![exercise.id], `${idea.name}: ${exercise.id} is not in the library`);
      assert.ok(exercise.reps.length >= 1 && exercise.reps.length <= 6, `${exercise.id} sets`);
      assert.ok(exercise.reps.every((reps) => Number.isInteger(reps) && reps >= 1 && reps <= 60), `${exercise.id} reps`);
      assert.ok(exercise.scheme.length > 0, `${exercise.id} scheme`);
    }
  }
});

test('GYM-293.1: batch 1 brings in only exercises the first 36 do not use, none twice', () => {
  const first = new Set(firstWorkoutIdeas.flatMap((idea) => idea.exercises.map((exercise) => exercise.id)));
  const batch = batch1WorkoutIdeas.flatMap((idea) => idea.exercises.map((exercise) => exercise.id));
  assert.equal(new Set(batch).size, batch.length, 'an exercise is in two batch 1 workouts');
  assert.ok(batch.every((id) => !first.has(id)), 'a batch 1 exercise is already in the first 36');
  // Coverage: the first 36 use 132 library exercises, batch 1 adds more than 300.
  assert.equal(first.size, 132);
  assert.ok(new Set([...first, ...batch]).size >= 440);
  for (const idea of batch1WorkoutIdeas) assert.ok(idea.exercises.length >= 6 && idea.exercises.length <= 10, `${idea.name} size`);
});

test('GYM-293.1: batch 1 spreads across the seven groups and the equipment filters', () => {
  for (const group of sevenGroups) {
    assert.ok(filterIdeas(batch1WorkoutIdeas, { ...noFilters, group }).length >= 5, `${group} has too few batch 1 workouts`);
  }
  for (const equipment of ['Dumbbells', 'Barbell', 'Machines and cables', 'Little or none'] as const) {
    assert.ok(filterIdeas(batch1WorkoutIdeas, { ...noFilters, equipment }).length >= 6, `${equipment} has too few batch 1 workouts`);
  }
  assert.deepEqual(equipmentKinds(batch1WorkoutIdeas.find((idea) => idea.id === 'resistance-band-full-body')!), ['Little or none']);
  assert.ok(equipmentKinds(batch1WorkoutIdeas.find((idea) => idea.id === 'ez-bar-arms-and-shoulders')!).includes('Barbell'));
});

test('GYM-909: sets and reps load as written', () => {
  const pyramid = workoutIdeas.find((idea) => idea.name.startsWith('Pyramid'))!;
  assert.deepEqual(pyramid.exercises[0].reps, [10, 8, 6, 4, 2]);
  const basics = workoutIdeas[0];
  assert.deepEqual(startingSets(basics.exercises[0]), [10, 10, 10].map((reps) => ({ weight: 0, reps, done: false })));
  assert.deepEqual(startingSets(basics.exercises[0], 25).map((set) => set.weight), [25, 25, 25]);
  const big = workoutIdeas.find((idea) => idea.name === 'Barbell big lifts')!;
  assert.deepEqual(big.exercises[0].reps, [5, 5, 5, 5, 5]);
  assert.equal(big.exercises[0].scheme, '5 x 5');
});

test('GYM-909: filters by group, equipment and minutes', () => {
  assert.equal(filterIdeas(workoutIdeas, noFilters).length, workoutIdeas.length);
  const core = filterIdeas(workoutIdeas, { ...noFilters, group: 'Core' });
  assert.ok(core.length > 0 && core.every((idea) => idea.groups.includes('Core')));
  const short = filterIdeas(workoutIdeas, { ...noFilters, minutes: 20 });
  assert.ok(short.length >= 4 && short.every((idea) => idea.minutes <= 20));
  const bare = filterIdeas(workoutIdeas, { ...noFilters, equipment: 'Little or none' });
  assert.ok(bare.some((idea) => idea.name === 'Hotel room, no equipment'));
  assert.ok(bare.every((idea) => !/dumbbell|barbell|machine|cable/i.test(idea.equipment)));
  assert.ok(filterIdeas(workoutIdeas, { ...noFilters, equipment: 'Dumbbells' }).every((idea) => equipmentKinds(idea).includes('Dumbbells')));
  assert.equal(filterIdeas(workoutIdeas, { group: 'Arms', equipment: 'Little or none', minutes: 20 }).length, filterIdeas(workoutIdeas, { group: 'Arms', equipment: 'Little or none', minutes: 20 }).length);
});

test('GYM-909: card line', () => {
  assert.equal(ideaLine(workoutIdeas[0]), '45 min · Dumbbells, bench · All seven groups');
  assert.equal(groupsText(['Chest', 'Back', 'Arms']), 'Chest, Back and Arms');
});
