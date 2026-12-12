import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addDays, dayKeyAt } from './calendar';
import {
  anyEquipment,
  freshAfterDays,
  freshIdeas,
  freshPool,
  freshRowSize,
  ideaLine,
  lastDone,
  matchesEquipment,
  neverTried,
  seededShuffle,
  trainedGroups,
  type Candidate,
  type LoggedWorkout,
} from './fresh-ideas';

const groups = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Core'];
const done = (id: string) => ({ id, sets: [{ done: true }] });
const skipped = (id: string) => ({ id, sets: [{ done: false }] });
const workout = (groupList: string[], exercises: LoggedWorkout['exercises']): LoggedWorkout => ({ groups: groupList, exercises });

// Equipment: 0 Barbell, 1 Dumbbell, 2 Cable, 3 Machine, 4 Bodyweight.
const library: Candidate[] = [
  { id: 'bench', group: 'Chest', equipment: 0, rank: 0 },
  { id: 'db-bench', group: 'Chest', equipment: 1, rank: 3 },
  { id: 'fly', group: 'Chest', equipment: 1, rank: 10 },
  { id: 'cable-cross', group: 'Chest', equipment: 2, rank: 20 },
  { id: 'push-up', group: 'Chest', equipment: 4, rank: 5 },
  { id: 'rare-chest', group: 'Chest', equipment: 1, rank: Number.MAX_SAFE_INTEGER },
  { id: 'row', group: 'Back', equipment: 0, rank: 1 },
  { id: 'pulldown', group: 'Back', equipment: 2, rank: 7 },
  { id: 'db-row', group: 'Back', equipment: 1, rank: 12 },
  { id: 'squat', group: 'Legs', equipment: 0, rank: 2 },
  { id: 'curl', group: 'Arms', equipment: 1, rank: 4 },
];
const groupOf = (id: string) => library.find((item) => item.id === id)?.group;

test('GYM-908: last done counts days to today, keeps the newest, skips unchecked sets and days to come', () => {
  const today = '2026-12-12';
  const days = new Map<string, LoggedWorkout[]>([
    ['2026-12-12', [workout(['Chest'], [done('bench'), skipped('fly')])]],
    ['2026-11-01', [workout(['Chest', 'Back'], [done('bench'), done('row')])]],
    ['2026-10-01', [workout(['Back'], [done('row'), done('pulldown')])]],
    ['2026-12-20', [workout(['Legs'], [done('squat')])]],
  ]);
  const last = lastDone(days, today);
  assert.equal(last.get('bench'), 0);
  assert.equal(last.get('row'), 41);
  assert.equal(last.get('pulldown'), 72);
  assert.equal(last.has('fly'), false, 'a set never checked is not done');
  assert.equal(last.has('squat'), false, 'a day still to come is ignored');
});

test('GYM-908: the groups the person trains, in tile order, from workouts and the exercises done', () => {
  const today = '2026-12-12';
  const days = new Map<string, LoggedWorkout[]>([
    ['2026-12-10', [workout(['Back'], [done('curl')])]],
    ['2026-12-01', [workout(['Cardio'], [])]],
    ['2026-12-30', [workout(['Legs'], [done('squat')])]],
  ]);
  assert.deepEqual(trainedGroups(days, today, groupOf, groups), ['Back', 'Arms']);
  assert.deepEqual(trainedGroups(new Map(), today, groupOf, groups), []);
});

test('GYM-908: fresh ideas are never tried or not done in 30+ days, from trained groups only, dropped ones first', () => {
  const last = new Map([
    ['bench', 2],
    ['db-bench', 45],
    ['push-up', freshAfterDays],
    ['fly', freshAfterDays - 1],
    ['row', 90],
  ]);
  const pool = freshPool(library, last, ['Chest', 'Back'], anyEquipment, 3);
  assert.deepEqual(
    pool.map((idea) => [idea.id, idea.days]),
    [
      ['row', 90],
      ['db-bench', 45],
      ['push-up', 30],
      ['pulldown', null],
      ['db-row', null],
      ['cable-cross', null],
    ]
  );
  assert.ok(!pool.some((idea) => idea.id === 'bench' || idea.id === 'fly'), 'done in the last 30 days stays out');
  assert.ok(!pool.some((idea) => idea.group === 'Legs' || idea.group === 'Arms'), 'groups not trained stay out');
  assert.ok(!pool.some((idea) => idea.id === 'rare-chest'), 'rare exercises wait while there are enough common ones');
});

test('GYM-908: rare exercises fill in when there are too few common ones', () => {
  const last = new Map([
    ['bench', 1],
    ['db-bench', 1],
    ['fly', 1],
    ['cable-cross', 1],
  ]);
  const pool = freshPool(library, last, ['Chest'], anyEquipment, 3);
  assert.deepEqual(pool.map((idea) => idea.id), ['push-up', 'rare-chest']);
});

test('GYM-908: a newly logged exercise leaves the row on the next open', () => {
  const today = '2026-12-12';
  const before = new Map<string, LoggedWorkout[]>([['2026-12-01', [workout(['Chest'], [done('bench')])]]]);
  const first = freshIdeas(library, lastDone(before, today), ['Chest'], anyEquipment, 0);
  assert.ok(first.some((idea) => idea.id === 'db-bench'));
  const after = new Map(before);
  after.set(today, [workout(['Chest'], [done('db-bench')])]);
  const next = freshIdeas(library, lastDone(after, today), ['Chest'], anyEquipment, 0);
  assert.ok(!next.some((idea) => idea.id === 'db-bench'), 'logged today, so gone');
  // On any shuffle too.
  for (let seed = 1; seed <= 20; seed++) {
    assert.ok(!freshIdeas(library, lastDone(after, today), ['Chest'], anyEquipment, seed).some((idea) => idea.id === 'db-bench'));
  }
});

test('GYM-908: the row and Never tried respect the equipment filter', () => {
  const last = new Map([['bench', 1]]);
  const dumbbells = freshIdeas(library, last, ['Chest', 'Back', 'Arms'], '1', 0, 10);
  assert.ok(dumbbells.length > 0);
  assert.ok(dumbbells.every((idea) => idea.equipment === 1));
  const cable = freshIdeas(library, last, ['Chest', 'Back'], '2', 0, 10);
  assert.deepEqual(cable.map((idea) => idea.id).sort(), ['cable-cross', 'pulldown']);
  assert.equal(matchesEquipment(3, anyEquipment), true);
  assert.equal(matchesEquipment(3, '3'), true);
  assert.equal(matchesEquipment(3, '0'), false);
  // The list's Never tried filter, then its Equipment filter, as the exercise list applies them.
  const list = neverTried(library, last).filter((item) => matchesEquipment(item.equipment, '0'));
  assert.deepEqual(list.map((item) => item.id), ['row', 'squat']);
});

test('Batch 3 (GYM-908 with GYM-910): the row and Never tried follow several equipment picks at once', () => {
  const last = new Map([['bench', 1]]);
  // No picks means all equipment, the same as "all".
  assert.deepEqual(freshIdeas(library, last, ['Chest', 'Back'], [], 0, 10), freshIdeas(library, last, ['Chest', 'Back'], anyEquipment, 0, 10));
  assert.equal(matchesEquipment(3, []), true);
  // Dumbbell and Cable together: both kinds, nothing else.
  const both = freshIdeas(library, last, ['Chest', 'Back'], ['1', '2'], 0, 10);
  assert.deepEqual(both.map((idea) => idea.id).sort(), ['cable-cross', 'db-bench', 'db-row', 'fly', 'pulldown', 'rare-chest']);
  assert.ok(freshPool(library, last, ['Chest', 'Back'], ['1', '2']).every((idea) => idea.equipment === 1 || idea.equipment === 2));
  assert.equal(matchesEquipment(1, ['1', '2']), true);
  assert.equal(matchesEquipment(2, ['1', '2']), true);
  assert.equal(matchesEquipment(0, ['1', '2']), false);
  // One pick in a list gives the same ideas as that one index on its own.
  assert.deepEqual(freshIdeas(library, last, ['Chest', 'Back', 'Arms'], ['1'], 0, 10), freshIdeas(library, last, ['Chest', 'Back', 'Arms'], '1', 0, 10));
  // The list's Never tried filter, then two Equipment picks, as the exercise list applies them.
  const list = neverTried(library, last).filter((item) => matchesEquipment(item.equipment, ['0', '4']));
  assert.deepEqual(list.map((item) => item.id), ['push-up', 'row', 'squat']);
});

test('GYM-908: the row shows five at a time, Shuffle changes them and repeats for the same seed', () => {
  const last = new Map<string, number>();
  const all = ['Chest', 'Back', 'Legs', 'Arms'];
  const start = freshIdeas(library, last, all, anyEquipment, 0);
  assert.equal(start.length, freshRowSize);
  assert.deepEqual(start.map((idea) => idea.id), ['bench', 'row', 'squat', 'db-bench', 'curl']);
  const a = freshIdeas(library, last, all, anyEquipment, 7);
  const b = freshIdeas(library, last, all, anyEquipment, 7);
  assert.deepEqual(a, b, 'same seed, same pick');
  const seen = new Set<string>();
  for (let seed = 1; seed <= 30; seed++) {
    const pick = freshIdeas(library, last, all, anyEquipment, seed);
    assert.equal(pick.length, freshRowSize);
    assert.equal(new Set(pick.map((idea) => idea.id)).size, freshRowSize, 'no exercise twice');
    seen.add(pick.map((idea) => idea.id).join(','));
  }
  assert.ok(seen.size > 5, 'shuffles give different picks');
});

test('GYM-908: the shuffle keeps every item exactly once', () => {
  const list = Array.from({ length: 50 }, (_, index) => index);
  for (let seed = 1; seed <= 25; seed++) {
    const out = seededShuffle(list, seed);
    assert.equal(out.length, list.length);
    assert.deepEqual([...out].sort((x, y) => x - y), list);
  }
  assert.deepEqual(seededShuffle([], 3), []);
  assert.notDeepEqual(seededShuffle(list, 1), list);
});

test('GYM-908: nothing to suggest gives an empty row, and the line under each idea', () => {
  assert.deepEqual(freshIdeas(library, new Map(), [], anyEquipment, 0), []);
  assert.deepEqual(freshIdeas(library, new Map(), ['Chest'], '3', 0), [], 'no machine chest exercises');
  assert.equal(ideaLine(null), 'Never tried');
  assert.equal(ideaLine(45), 'Not done in 45 days');
});

test('GYM-908: days follow the local calendar day of a workout finished on this device', () => {
  const now = Date.now();
  const today = dayKeyAt(now);
  const days = new Map<string, LoggedWorkout[]>([
    [dayKeyAt(now), [workout(['Chest'], [done('fly')])]],
    [addDays(today, -40), [workout(['Chest'], [done('bench')])]],
  ]);
  const last = lastDone(days, today);
  assert.equal(last.get('fly'), 0);
  assert.equal(last.get('bench'), 40);
  const ideas = freshIdeas(library, last, ['Chest'], anyEquipment, 0);
  assert.equal(ideas[0].id, 'bench');
  assert.equal(ideaLine(ideas[0].days), 'Not done in 40 days');
  assert.ok(!ideas.some((idea) => idea.id === 'fly'));
});
