/// <reference types="node" />
/**
 * Node unit test for past-workouts/logic.ts (GYM-912): typed text (decimal comma too), the corrected list after an
 * edit, a remove and Undo, logged workouts on the right day, grouping by week (Monday to Sunday) and best sets.
 * Run with scripts/check-past-workouts.py, which runs it 10 times in several time zones (GYM-100).
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addDays, todayKey } from '../home/calendar';

import {
  addExercise,
  addSet,
  applyPastLog,
  bestFor,
  byWeek,
  changeSet,
  cleanDraft,
  dayProblem,
  draftProblem,
  emptyLog,
  exercisesFromLines,
  lineUsable,
  listMoved,
  parseWorkoutText,
  pastMoved,
  pastTitle,
  readNumber,
  removeExercise,
  removeFromLog,
  removeSet,
  saveToLog,
  setsPreview,
  toListWorkout,
  toPast,
  undoRemove,
  type ListWorkout,
  type Match,
  type PastWorkout,
} from './logic';

const library: Match[] = [
  { id: 'barbell-bench-press', name: 'Barbell Bench Press' },
  { id: 'dumbbell-bench-press', name: 'Dumbbell Bench Press' },
  { id: 'barbell-full-squat', name: 'Barbell Full Squat' },
  { id: 'pull-up', name: 'Pull-up' },
];
/** Every library exercise whose name has each typed word. */
const find = (name: string) => {
  const words = name.toLowerCase().split(/\s+/).filter(Boolean);
  return library.filter((item) => words.every((word) => item.name.toLowerCase().includes(word)));
};

const today = '2026-12-12'; // a Saturday

function listItem(key: string, daysAgo: number, exercises: [string, number, number, number][]): ListWorkout {
  return {
    key,
    name: key,
    groups: ['Chest'],
    daysAgo,
    minutes: 30,
    exercises: exercises.map(([id, sets, weight, reps]) => ({ id, name: id, sets: Array.from({ length: sets }, () => ({ weight, reps, done: true })) })),
  };
}

test('typed text: the example from the ticket', () => {
  const [line] = parseWorkoutText('Bench 60x8, 60x8, 62.5x6', 'kg', find);
  assert.equal(line.name, 'Bench');
  assert.deepEqual(line.sets, [
    { weight: 60, reps: 8 },
    { weight: 60, reps: 8 },
    { weight: 62.5, reps: 6 },
  ]);
  assert.equal(line.matches[0].id, 'barbell-bench-press');
  assert.equal(line.problem, undefined);
  assert.equal(setsPreview(line.sets, 'kg'), '3 sets: 60 kg x 8, 60 kg x 8, 62.5 kg x 6');
});

test('typed text: a decimal comma is accepted, with or without spaces after the set commas', () => {
  for (const text of ['Bench 60x8, 60x8, 62,5x6', 'Bench 60x8,60x8,62,5x6', 'Bench: 60 x 8, 60 x 8, 62,5 x 6']) {
    const [line] = parseWorkoutText(text, 'kg', find);
    assert.deepEqual(
      line.sets.map((set) => set.weight),
      [60, 60, 62.5],
      text
    );
    assert.deepEqual(
      line.sets.map((set) => set.reps),
      [8, 8, 6],
      text
    );
  }
  assert.equal(readNumber('62,5'), 62.5);
  assert.equal(readNumber('62.5'), 62.5);
  assert.ok(Number.isNaN(readNumber('abc')));
  assert.ok(Number.isNaN(readNumber('')));
});

test('typed text: several lines, x sets, bodyweight and units', () => {
  const lines = parseWorkoutText('Bench 60x8x3\nSquat 100 kg x 5; Pull up bw x 10, bw x 8\n\nDumbbell bench 135 lb x 10', 'kg', find);
  assert.equal(lines.length, 4);
  assert.equal(lines[0].sets.length, 3);
  assert.deepEqual(lines[1].sets, [{ weight: 100, reps: 5 }]);
  assert.equal(lines[1].matches[0].id, 'barbell-full-squat');
  assert.deepEqual(lines[2].sets, [
    { weight: 0, reps: 10 },
    { weight: 0, reps: 8 },
  ]);
  assert.equal(lines[2].matches[0].id, 'pull-up');
  assert.equal(lines[3].sets[0].weight, 61.2); // 135 lb in kg, one decimal
  assert.ok(lines.every(lineUsable));
});

test('typed text: problems are shown, not saved', () => {
  const lines = parseWorkoutText('Bench\n60x8\nZercher lunge 40x8\nBench 60x0', 'kg', find);
  assert.match(lines[0].problem ?? '', /No sets found/);
  assert.match(lines[1].problem ?? '', /exercise name/);
  assert.match(lines[2].problem ?? '', /No exercise called "Zercher lunge"/);
  assert.match(lines[3].problem ?? '', /Reps must be 1 to 999/);
  assert.equal(lines.filter(lineUsable).length, 0);
  assert.deepEqual(exercisesFromLines(lines), []);
  const heavy = parseWorkoutText('Bench 5000x1', 'kg', find);
  assert.match(heavy[0].problem ?? '', /more than 4500 kg/);
});

test('typed text: more than 20 sets keeps the first 20 (GYM-915); the same exercise twice is one exercise', () => {
  const [many] = parseWorkoutText('Bench 60x5x25', 'kg', find);
  assert.equal(many.sets.length, 20);
  // 12 sets, more than the old limit of 10, are all kept.
  assert.equal(parseWorkoutText('Bench 60x5x12', 'kg', find)[0].sets.length, 12);
  assert.ok(lineUsable(many));
  const lines = parseWorkoutText('Bench 60x8\nBench 70x5', 'kg', find);
  const exercises = exercisesFromLines(lines);
  assert.equal(exercises.length, 1);
  assert.deepEqual(exercises[0].sets, [
    { weight: 60, reps: 8 },
    { weight: 70, reps: 5 },
  ]);
  // Picking the other match for a line uses it.
  const picked = exercisesFromLines(parseWorkoutText('Bench 60x8', 'kg', find), { 1: 'dumbbell-bench-press' });
  assert.equal(picked[0].id, 'dumbbell-bench-press');
});

test('editing a set updates weight moved and records', () => {
  const all = [listItem('history-1', 1, [['barbell-bench-press', 3, 60, 8]]), listItem('history-5', 5, [['barbell-bench-press', 3, 70, 5]])];
  assert.equal(listMoved(applyPastLog(all, emptyLog, 'kg', today)), 3 * 60 * 8 + 3 * 70 * 5);
  assert.equal(bestFor(all, 'barbell-bench-press')?.weight, 70);

  // Open the workout of yesterday and change its last set to 80 x 6.
  const draft = toPast(all[0], addDays(today, -1), 'kg');
  const edited = changeSet(draft, 0, 2, { weight: 80, reps: 6 });
  assert.equal(pastMoved(edited), 60 * 8 * 2 + 80 * 6);
  const log = saveToLog(emptyLog, edited);
  const after = applyPastLog(all, log, 'kg', today);
  assert.equal(listMoved(after), 60 * 8 * 2 + 80 * 6 + 3 * 70 * 5);
  const best = bestFor(after, 'barbell-bench-press');
  assert.equal(best?.weight, 80);
  assert.equal(best?.reps, 6);
  assert.equal(best?.oneRepMax, 96);
  assert.equal(best?.sessions, 2);
  // The key stays, so the calendar and Stats still know it as the same workout.
  assert.equal(after[0].key, 'history-1');
});

test('editing the date, exercises and sets', () => {
  const all = [listItem('history-1', 1, [['barbell-bench-press', 2, 60, 8], ['pull-up', 2, 0, 10]])];
  let draft = toPast(all[0], addDays(today, -1), 'kg');
  draft = { ...draft, day: addDays(today, -4) };
  draft = removeExercise(draft, 1);
  draft = addSet(draft, 0);
  draft = removeSet(draft, 0, 0);
  draft = addExercise(draft, 'barbell-full-squat', 'Barbell Full Squat');
  const after = applyPastLog(all, saveToLog(emptyLog, draft), 'kg', today);
  assert.equal(after[0].daysAgo, 4);
  assert.deepEqual(
    after[0].exercises.map((e) => [e.id, e.sets.length]),
    [
      ['barbell-bench-press', 2],
      ['barbell-full-squat', 1],
    ]
  );
  // At most 20 sets, the same as the Workout screen (GYM-915).
  let big = draft;
  for (let i = 0; i < 30; i++) big = addSet(big, 0);
  assert.equal(big.exercises[0].sets.length, 20);
});

test('delete with Undo', () => {
  const all = [listItem('history-1', 1, [['barbell-bench-press', 3, 60, 8]]), listItem('history-3', 3, [['pull-up', 3, 0, 8]])];
  const removed = removeFromLog(emptyLog, 'history-1');
  assert.deepEqual(
    applyPastLog(all, removed, 'kg', today).map((w) => w.key),
    ['history-3']
  );
  assert.equal(removeFromLog(removed, 'history-1'), removed); // removing twice changes nothing
  const back = undoRemove(removed, 'history-1');
  assert.deepEqual(
    applyPastLog(all, back, 'kg', today).map((w) => w.key),
    ['history-1', 'history-3']
  );
});

test('backfilled workouts appear on the right day', () => {
  const all = [listItem('history-1', 1, [['barbell-bench-press', 3, 60, 8]]), listItem('history-9', 9, [['pull-up', 3, 0, 8]])];
  const day = addDays(today, -4);
  const logged: PastWorkout = {
    key: 'logged-a',
    day,
    name: '',
    groups: ['Legs'],
    unit: 'lb',
    exercises: [{ id: 'barbell-full-squat', name: 'Barbell Full Squat', sets: [{ weight: 225, reps: 5 }] }],
  };
  const log = saveToLog(emptyLog, logged);
  assert.equal(log.added.length, 1);
  const after = applyPastLog(all, log, 'kg', today);
  assert.deepEqual(
    after.map((w) => [w.key, w.daysAgo]),
    [
      ['history-1', 1],
      ['logged-a', 4],
      ['history-9', 9],
    ]
  );
  // Weights are kept as typed and shown in the person's unit.
  assert.equal(after[1].exercises[0].sets[0].weight, 102.1);
  assert.equal(after[1].name, 'Legs, Dec 8');
  // Saving it again (an edit) replaces it, never a second copy.
  const again = saveToLog(log, { ...logged, name: 'Leg day' });
  assert.equal(again.added.length, 1);
  assert.equal(applyPastLog(all, again, 'kg', today).filter((w) => w.key === 'logged-a').length, 1);
  // Days later it is still on its own day.
  const later = applyPastLog(all, again, 'kg', addDays(today, 3));
  assert.equal(later.find((w) => w.key === 'logged-a')?.daysAgo, 7);
  // The server's history reading it back after sync (same day, same exercises) is listed once.
  const readBack = listItem('history-4', 4, [['barbell-full-squat', 1, 102, 5]]);
  const once = applyPastLog([...all, readBack], again, 'kg', today);
  assert.equal(once.filter((w) => w.daysAgo === 4).length, 1);
  // A logged workout can be removed and brought back too.
  assert.equal(applyPastLog(all, removeFromLog(again, 'logged-a'), 'kg', today).length, 2);
});

test('grouped by week, Monday to Sunday, newest first', () => {
  const items = ['2026-12-12', '2026-12-07', '2026-12-06', '2026-11-30', '2026-11-29', '2026-12-09'].map((day) => ({ day }));
  const weeks = byWeek(items, today);
  assert.deepEqual(
    weeks.map((w) => [w.start, w.title, w.items.map((i) => i.day)]),
    [
      ['2026-12-07', 'This week', ['2026-12-12', '2026-12-09', '2026-12-07']],
      ['2026-11-30', 'Last week', ['2026-12-06', '2026-11-30']],
      ['2026-11-23', 'Nov 23 to 29', ['2026-11-29']],
    ]
  );
  assert.equal(weeks[0].range, 'Dec 7 to 13');
  assert.deepEqual(byWeek([], today), []);
});

test('the day of a logged workout', () => {
  assert.equal(dayProblem(today, today), null);
  assert.equal(dayProblem(addDays(today, -400), today), null);
  assert.match(dayProblem(addDays(today, 1), today) ?? '', /not happened yet/);
  assert.match(dayProblem('2026-02-30', today) ?? '', /year-month-day/);
  assert.match(dayProblem('12/09/2026', today) ?? '', /year-month-day/);
  // todayKey is a real day in every time zone the check runs in.
  assert.equal(dayProblem(todayKey(), todayKey()), null);
});

test('a draft is checked before saving and rounded to one decimal', () => {
  const base: PastWorkout = { key: 'logged-b', day: today, name: ' Push ', groups: [], unit: 'kg', exercises: [] };
  assert.match(draftProblem(base, today) ?? '', /at least one exercise/);
  const one = addExercise(base, 'pull-up', 'Pull-up', []);
  assert.match(draftProblem(one, today) ?? '', /no sets/);
  const bad = addExercise(base, 'pull-up', 'Pull-up', [{ weight: 0, reps: 0 }]);
  assert.match(draftProblem(bad, today) ?? '', /reps/);
  const heavy = addExercise(base, 'pull-up', 'Pull-up', [{ weight: 4501, reps: 1 }]);
  assert.match(draftProblem(heavy, today) ?? '', /weights/);
  const nan = addExercise(base, 'pull-up', 'Pull-up', [{ weight: NaN, reps: 5 }]);
  assert.match(draftProblem(nan, today) ?? '', /weights/);
  const good = addExercise(base, 'pull-up', 'Pull-up', [{ weight: 10.04, reps: 5 }]);
  assert.equal(draftProblem(good, today), null);
  const clean = cleanDraft(good);
  assert.equal(clean.name, 'Push');
  assert.equal(clean.exercises[0].sets[0].weight, 10);
  assert.equal(pastTitle({ ...clean, name: '', groups: ['Back', 'Arms'] }), 'Back and Arms, Dec 12');
});

test('a list workout and back', () => {
  const item = listItem('today-1', 0, [['pull-up', 2, 0, 10]]);
  item.exercises[0].sets.push({ weight: 0, reps: 5, done: false });
  const past = toPast(item, today, 'lb', 'Morning');
  assert.equal(past.exercises[0].sets.length, 2); // a set not checked off is not part of the past workout
  assert.equal(past.name, 'Morning');
  const back = toListWorkout(past, 'lb', today);
  assert.equal(back.name, 'Morning');
  assert.equal(back.minutes, 30);
  assert.equal(back.daysAgo, 0);
});
