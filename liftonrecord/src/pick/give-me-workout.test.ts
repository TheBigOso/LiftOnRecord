import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  daysSinceTrained,
  family,
  giveWorkout,
  leastRecentGroups,
  planFor,
  swapOne,
  workoutGroups,
  type Candidate,
  type DoneWorkout,
} from './give-me-workout';

const today = '2026-12-11';
const history: DoneWorkout[] = [
  { day: '2026-12-10', groups: ['Chest'], exerciseIds: ['barbell-bench-press', 'dumbbell-fly'] },
  { day: '2026-12-08', groups: ['Legs', 'Glutes'], exerciseIds: ['barbell-squat', 'glute-bridge'] },
  { day: '2026-12-05', groups: ['Back'], exerciseIds: ['pull-up', 'barbell-bent-over-row'] },
  { day: '2026-11-20', groups: ['Arms'], exerciseIds: ['barbell-curl'] },
  { day: '2026-12-20', groups: ['Core'], exerciseIds: ['front-plank'] }, // after today: ignored
];

// A small library: several per group, some done lately, some sharing a movement.
const library: Candidate[] = [
  ['barbell-bench-press', 'Chest', true], ['dumbbell-bench-press', 'Chest', true], ['incline-dumbbell-bench-press', 'Chest', true],
  ['dumbbell-fly', 'Chest', true], ['cable-crossover', 'Chest', true], ['push-up', 'Chest', true], ['chest-dip', 'Chest', false],
  ['pull-up', 'Back', true], ['barbell-bent-over-row', 'Back', true], ['seated-cable-row', 'Back', true], ['lat-pulldown', 'Back', true],
  ['one-arm-dumbbell-row', 'Back', true], ['hyperextension', 'Back', false], ['straight-arm-pulldown', 'Back', false],
  ['dumbbell-shoulder-press', 'Shoulders', true], ['dumbbell-lateral-raise', 'Shoulders', true], ['dumbbell-rear-delt-fly', 'Shoulders', true],
  ['barbell-upright-row', 'Shoulders', false], ['cable-front-raise', 'Shoulders', false],
  ['barbell-curl', 'Arms', true], ['dumbbell-hammer-curl', 'Arms', true], ['cable-triceps-pushdown', 'Arms', true], ['bench-dip', 'Arms', false],
  ['barbell-squat', 'Legs', true], ['dumbbell-lunge', 'Legs', true], ['lever-leg-extension', 'Legs', true], ['lever-seated-leg-curl', 'Legs', true],
  ['glute-bridge', 'Glutes', true], ['barbell-hip-thrust', 'Glutes', true], ['cable-kickback', 'Glutes', false],
  ['front-plank', 'Core', true], ['russian-twist', 'Core', true], ['hanging-knee-raise', 'Core', true], ['side-plank', 'Core', true],
].map(([id, group, popular]) => ({ id: id as string, name: id as string, group: group as string, popular: popular as boolean }));

test('GYM-905: groups trained least recently come first, never trained first of all, ties in tile order (10 runs)', () => {
  for (let run = 0; run < 10; run += 1) {
    const since = daysSinceTrained(history, today);
    assert.equal(since.Chest, 1);
    assert.equal(since.Legs, 3);
    assert.equal(since.Core, null, 'a workout after today does not count');
    assert.equal(since.Shoulders, null);
    // Never trained: Shoulders, Core (tile order); then Arms (21 days), Back (6), Legs and Glutes (3, tile order), Chest (1).
    assert.deepEqual(leastRecentGroups(history, today, 7), ['Shoulders', 'Core', 'Arms', 'Back', 'Legs', 'Glutes', 'Chest']);
    assert.deepEqual(leastRecentGroups(history, today, 2), ['Shoulders', 'Core']);
    assert.deepEqual(leastRecentGroups([], today, 3), ['Chest', 'Back', 'Shoulders']);
    assert.deepEqual(leastRecentGroups(history, today, 0), []);
    assert.deepEqual(workoutGroups, ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Core']);
  }
});

test('GYM-905: the length sets the groups and the exercises', () => {
  assert.deepEqual(planFor(20), { groups: 1, perGroup: 3 });
  assert.deepEqual(planFor(40), { groups: 2, perGroup: 2 });
  assert.deepEqual(planFor(60), { groups: 3, perGroup: 2 });
});

test('GYM-905: movement families', () => {
  assert.equal(family('barbell-bench-press'), 'bench-press');
  assert.equal(family('incline-dumbbell-bench-press'), 'bench-press');
  assert.equal(family('seated-cable-row'), 'row');
  assert.equal(family('one-arm-dumbbell-row'), 'row');
  assert.equal(family('barbell-bent-over-row'), 'row');
  assert.equal(family('push-up'), 'push-up');
});

test('GYM-905: same day, groups and roll give the same list; Shuffle gives another (10 runs)', () => {
  for (let run = 0; run < 10; run += 1) {
    const base = { candidates: library, groups: ['Chest', 'Back'], perGroup: 2, history, today };
    const a = giveWorkout({ ...base, roll: 0 });
    const b = giveWorkout({ ...base, roll: 0 });
    assert.deepEqual(a, b);
    let differs = false;
    for (let roll = 1; roll < 6 && !differs; roll += 1) {
      differs = JSON.stringify(giveWorkout({ ...base, roll }).exercises) !== JSON.stringify(a.exercises);
    }
    assert.ok(differs, 'Shuffle gives a different list');
  }
});

test('GYM-905: picks stay in their groups, skip what was done in the last 30 days, one per movement (1,000 runs)', () => {
  const recent = new Set(['barbell-bench-press', 'dumbbell-fly', 'pull-up', 'barbell-bent-over-row', 'barbell-squat', 'glute-bridge', 'barbell-curl']);
  for (let roll = 0; roll < 1000; roll += 1) {
    const groups = leastRecentGroups(history, today, 1 + (roll % 7));
    const given = giveWorkout({ candidates: library, groups, perGroup: 2, history, today, roll });
    assert.deepEqual(given.short, []);
    assert.equal(given.exercises.length, groups.length * 2);
    for (const item of given.exercises) {
      assert.ok(groups.includes(item.group), `${item.id} is outside ${groups}`);
      assert.ok(!recent.has(item.id), `${item.id} was done in the last 30 days`);
    }
    for (const group of groups) {
      const keys = given.exercises.filter((item) => item.group === group).map((item) => family(item.id));
      assert.equal(new Set(keys).size, keys.length, `two of one movement in ${group}`);
    }
    assert.equal(new Set(given.exercises.map((item) => item.id)).size, given.exercises.length);
  }
});

test('GYM-905: common exercises come before rare ones while enough exist', () => {
  for (let roll = 0; roll < 50; roll += 1) {
    const given = giveWorkout({ candidates: library, groups: ['Shoulders'], perGroup: 3, history: [], today, roll });
    assert.ok(given.exercises.every((item) => item.popular), given.exercises.map((item) => item.id).join());
  }
});

test('GYM-905: a group with too few matches gives what it has and says so', () => {
  const given = giveWorkout({ candidates: library, groups: ['Glutes'], perGroup: 5, history: [], today, roll: 3 });
  assert.equal(given.exercises.length, 3);
  assert.deepEqual(given.short, ['Glutes']);
  const none = giveWorkout({ candidates: library, groups: ['Cardio'], perGroup: 2, history: [], today, roll: 0 });
  assert.deepEqual(none.exercises, []);
  assert.deepEqual(none.short, ['Cardio']);
});

test('GYM-905: Swap changes one exercise for another of its group, not in the list (10 runs)', () => {
  for (let run = 0; run < 10; run += 1) {
    const given = giveWorkout({ candidates: library, groups: ['Chest', 'Core'], perGroup: 2, history, today, roll: run });
    const swapped = swapOne({ current: given.exercises, index: 0, candidates: library, history, today, roll: run + 1 });
    assert.equal(swapped.length, given.exercises.length);
    assert.notEqual(swapped[0].id, given.exercises[0].id);
    assert.equal(swapped[0].group, given.exercises[0].group);
    assert.deepEqual(swapped.slice(1), given.exercises.slice(1));
    assert.equal(new Set(swapped.map((item) => item.id)).size, swapped.length);
  }
});
