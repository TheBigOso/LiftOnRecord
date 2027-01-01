/**
 * The shape of the loop saved on the device (GYM-315): what is written, what is read back, and what is refused
 * but kept. A copy must never be thrown away and must never be half applied.
 *
 * Run from liftonrecord/ through scripts/check-save-on-device.py, or with the whole unit test set.
 */

import assert from 'node:assert/strict';
import test from 'node:test';

import { migrate, packLoop, savedSchema, sessionAtStart, trimLoop, unpackLoop, weighInsAtStart, workoutAtStart, type SavedLoop } from './saved-shape';

const aSet = (weight: number, reps: number, done = true) => ({ weight, reps, done });

function aLoop(forUser = ''): SavedLoop {
  return packLoop({
    savedAt: 1_766_000_000_000,
    forUser,
    workout: {
      name: 'Push day',
      sets: { 'barbell-bench-press': [aSet(135, 8), aSet(145, 6)] },
      currentExercise: 'barbell-bench-press',
      startedAt: 1_765_999_000_000,
      standardSets: 4,
      standardReps: 10,
      standardRepsPerSet: undefined,
      useLastTime: true,
      useStandard: true,
      units: 'lb',
      finished: [
        { name: '', groups: ['Chest'], finishedAt: 1_765_900_000_000, exercises: [{ id: 'push-up', name: 'Push-up', sets: [aSet(0, 15)] }] },
        { name: '', groups: ['Back'], finishedAt: 1_765_800_000_000, exercises: [{ id: 'pull-up', name: 'Pull-up', sets: [aSet(0, 8)] }] },
        { name: '', groups: ['Legs'], finishedAt: 1_765_700_000_000, exercises: [{ id: 'barbell-full-squat', name: 'Barbell Full Squat', sets: [aSet(225, 5)] }] },
      ],
    },
    session: {
      workoutInProgress: true,
      pickedExercises: ['barbell-bench-press', 'push-up'],
      pickedToday: { Chest: 2 },
      plannedDays: { '2026-12-21': ['Legs'] },
      plannedSaved: { '2026-12-22': 'saved-push-day' },
    },
    saved: {
      saved: [{ id: 'saved-push-day', name: 'Push day', groups: ['Chest'], savedOn: '2026-12-01', units: 'lb', exercises: [{ id: 'barbell-bench-press', sets: [aSet(155, 8, false)] }] }],
      removed: [],
      lastDone: { 'saved-push-day': '2026-12-19' },
    },
  });
}

test('what is written carries the version marker and the three parts', () => {
  const loop = aLoop();
  assert.equal(loop.schema, savedSchema);
  assert.equal(loop.workout.units, 'lb');
  assert.equal(loop.session.workoutInProgress, true);
  assert.equal(loop.saved.saved.length, 1);
});

test('what is written is read back whole: sets, reps, weights, planned days and Last done', () => {
  const answer = unpackLoop(JSON.stringify(aLoop()), '');
  assert.equal(answer.ok, true);
  if (!answer.ok) return;
  assert.deepEqual(answer.loop.workout.sets['barbell-bench-press'], [aSet(135, 8), aSet(145, 6)]);
  assert.equal(answer.loop.workout.startedAt, 1_765_999_000_000);
  assert.equal(answer.loop.workout.finished.length, 3);
  assert.equal(answer.loop.workout.finished[0].exercises[0].sets[0].reps, 15);
  assert.deepEqual(answer.loop.session.pickedExercises, ['barbell-bench-press', 'push-up']);
  assert.deepEqual(answer.loop.session.plannedDays, { '2026-12-21': ['Legs'] });
  assert.deepEqual(answer.loop.session.plannedSaved, { '2026-12-22': 'saved-push-day' });
  assert.deepEqual(answer.loop.saved.lastDone, { 'saved-push-day': '2026-12-19' });
});

test('a finished workout keeps the moment it was finished, so it lands on its own day after a restart', () => {
  const answer = unpackLoop(JSON.stringify(aLoop()), '');
  assert.equal(answer.ok, true);
  if (!answer.ok) return;
  assert.deepEqual(
    answer.loop.workout.finished.map((workout) => workout.finishedAt),
    [1_765_900_000_000, 1_765_800_000_000, 1_765_700_000_000]
  );
});

test('nothing saved yet: nothing to apply and nothing to keep', () => {
  const answer = unpackLoop(undefined, '');
  assert.equal(answer.ok, false);
  if (answer.ok) return;
  assert.equal(answer.keep, false);
});

test('a copy from a newer build is refused and kept, never read wrongly and never wiped', () => {
  const newer = { ...aLoop(), schema: savedSchema + 1 };
  const answer = unpackLoop(JSON.stringify(newer), '');
  assert.equal(answer.ok, false);
  if (answer.ok) return;
  assert.equal(answer.keep, true);
  assert.match(answer.why, /schema/);
});

test("another account's copy on the same device is refused and kept", () => {
  const answer = unpackLoop(JSON.stringify(aLoop('person-a')), 'person-b');
  assert.equal(answer.ok, false);
  if (answer.ok) return;
  assert.equal(answer.keep, true);
  // And the same copy is read for the person it belongs to.
  const mine = unpackLoop(JSON.stringify(aLoop('person-a')), 'person-a');
  assert.equal(mine.ok, true);
});

test('a copy written while sign-in was a stand-in is read when sign-in is still a stand-in', () => {
  assert.equal(unpackLoop(JSON.stringify(aLoop('')), '').ok, true);
});

test('text that is not readable, or is the wrong shape, is refused and kept', () => {
  for (const text of ['{half written', '[]', '"a string"', JSON.stringify({ schema: savedSchema, forUser: '' })]) {
    const answer = unpackLoop(text, '');
    assert.equal(answer.ok, false, `${text} was read`);
    if (!answer.ok) assert.equal(answer.keep, true, `${text} was not kept`);
  }
});

test('one part with the wrong shape refuses the whole copy rather than applying half of it', () => {
  const broken = { ...aLoop(), workout: { ...aLoop().workout, finished: 'not a list' } };
  const answer = unpackLoop(JSON.stringify(broken), '');
  assert.equal(answer.ok, false);
  if (!answer.ok) assert.equal(answer.keep, true);
});

test('trimming keeps the newest finished workouts and says it trimmed', () => {
  const trimmed = trimLoop(aLoop(), 2);
  assert.equal(trimmed.trimmed, true);
  assert.deepEqual(
    trimmed.workout.finished.map((workout) => workout.finishedAt),
    [1_765_900_000_000, 1_765_800_000_000]
  );
  // Everything else is untouched.
  assert.deepEqual(trimmed.session, aLoop().session);
});

test('migrate passes this version through and refuses what it cannot bring up', () => {
  const loop = aLoop() as unknown as Record<string, unknown>;
  assert.equal(migrate(loop), loop);
  assert.equal(migrate({ ...loop, schema: savedSchema + 1 }), null);
  assert.equal(migrate({ ...loop, schema: 0 }), null);
  assert.equal(migrate({ ...loop, schema: 'one' }), null);
});

test('a new day starts with nothing picked, unless a workout is going (GYM-341)', () => {
  const loop = aLoop();
  const day = 24 * 60 * 60 * 1000;
  const idle: SavedLoop = { ...loop, session: { ...loop.session, workoutInProgress: false } };
  const going: SavedLoop = { ...loop, session: { ...loop.session, workoutInProgress: true } };
  assert.deepEqual(sessionAtStart(idle, idle.savedAt + day).pickedExercises, []);
  assert.deepEqual(sessionAtStart(idle, idle.savedAt + day).pickedToday, {});
  assert.deepEqual(sessionAtStart(idle, idle.savedAt).pickedExercises, loop.session.pickedExercises);
  assert.deepEqual(sessionAtStart(going, going.savedAt + day).pickedExercises, loop.session.pickedExercises);
});

test('a leftover name does not reach the next workout (GYM-344)', () => {
  const loop = aLoop();
  const day = 24 * 60 * 60 * 1000;
  const idle: SavedLoop = { ...loop, session: { ...loop.session, workoutInProgress: false, starredExercises: [], starredGroups: [] } };
  const going: SavedLoop = { ...idle, session: { ...idle.session, workoutInProgress: true } };
  const older: SavedLoop = { ...loop, session: { ...loop.session, workoutInProgress: false } };
  // A plan loaded today keeps its name with its picks; the next day both are gone.
  assert.equal(workoutAtStart(idle, idle.savedAt).name, 'Push day');
  assert.equal(workoutAtStart(idle, idle.savedAt + day).name, '');
  // A workout that is going keeps its name, whenever it is opened again and whichever build wrote it.
  assert.equal(workoutAtStart(going, going.savedAt + day).name, 'Push day');
  assert.equal(workoutAtStart(loop, loop.savedAt + day).name, 'Push day');
  // An older copy still held the name of a workout already finished.
  assert.equal(workoutAtStart(older, older.savedAt).name, '');
  // Nothing else changes but the sets (below), and the finished workouts keep theirs.
  assert.deepEqual({ ...workoutAtStart(idle, idle.savedAt + day), name: 'Push day', sets: idle.workout.sets }, idle.workout);
});

test('the sets of a plan never started go with its picks, those of a workout in progress stay (GYM-470)', () => {
  const loop = aLoop();
  const day = 24 * 60 * 60 * 1000;
  const idle: SavedLoop = { ...loop, session: { ...loop.session, workoutInProgress: false, starredExercises: [], starredGroups: [] } };
  const going: SavedLoop = { ...idle, session: { ...idle.session, workoutInProgress: true } };
  assert.notDeepEqual(idle.workout.sets, {});
  assert.deepEqual(workoutAtStart(idle, idle.savedAt).sets, idle.workout.sets);
  assert.deepEqual(workoutAtStart(idle, idle.savedAt + day).sets, {});
  assert.deepEqual(workoutAtStart(going, going.savedAt + day).sets, idle.workout.sets);
});

test('stars come back, and a copy from before they were saved does not touch them (GYM-341)', () => {
  const loop = aLoop();
  const starred: SavedLoop = { ...loop, session: { ...loop.session, starredExercises: ['push-up'], starredGroups: ['Legs'], allStarred: false } };
  assert.deepEqual(sessionAtStart(starred, loop.savedAt).starredExercises, ['push-up']);
  assert.deepEqual(sessionAtStart(starred, loop.savedAt).starredGroups, ['Legs']);
  assert.equal(sessionAtStart(starred, loop.savedAt).allStarred, false);
  assert.equal('starredGroups' in sessionAtStart(loop, loop.savedAt), false);
  assert.equal('allStarred' in sessionAtStart(loop, loop.savedAt), false);
  assert.equal('starredExercises' in sessionAtStart(loop, loop.savedAt), false);
});

test('logged weights come back as typed, and a copy from before they were saved still gives its workouts (GYM-361)', () => {
  const weighIns = [
    { day: 20444, weight: { unit: 'lb' as const, value: 204.5 } },
    { day: 20445, weight: { unit: 'kg' as const, value: 92.8 } },
  ];
  const read = unpackLoop(JSON.stringify(packLoop({ ...aLoop(), weighIns })), '');
  assert.ok(read.ok);
  assert.deepEqual(weighInsAtStart(read.loop), weighIns);

  const older = unpackLoop(JSON.stringify(aLoop()), '');
  assert.ok(older.ok);
  assert.equal(weighInsAtStart(older.loop), null);
  assert.equal(older.loop.workout.finished.length, 3);
});

test('a weigh-in that is not readable is left out and never costs the workouts (GYM-361)', () => {
  const good = { day: 20444, weight: { unit: 'lb', value: 204.5 } };
  const bad = [null, 7, {}, { day: 20444 }, { day: 'x', weight: good.weight }, { day: 1, weight: { unit: 'st', value: 14 } }, { day: 1, weight: { unit: 'lb', value: 0 } }];
  const read = unpackLoop(JSON.stringify({ ...aLoop(), weighIns: [...bad, good] }), '');
  assert.ok(read.ok);
  assert.deepEqual(weighInsAtStart(read.loop), [good]);
  assert.equal(read.loop.workout.finished.length, 3);

  const wrong = unpackLoop(JSON.stringify({ ...aLoop(), weighIns: 'lots' }), '');
  assert.ok(wrong.ok);
  assert.equal(weighInsAtStart(wrong.loop), null);
});

test('On from before there was Ask every time was no choice, so it asks; a choice stays (GYM-479)', () => {
  const loop = aLoop();
  const start = (session: object) => sessionAtStart({ ...loop, session: { ...loop.session, ...session } }, loop.savedAt);
  assert.equal(start({ autoDownload: 'on', dataWarned: true }).autoDownload, 'ask');
  assert.equal('dataWarned' in start({ autoDownload: 'on', dataWarned: true }), false);
  for (const choice of ['off', 'wifi']) assert.equal(start({ autoDownload: choice, dataWarned: true }).autoDownload, choice);
  assert.equal(start({ autoDownload: 'on' }).autoDownload, 'on');
  assert.equal('autoDownload' in start({}), false);
});
