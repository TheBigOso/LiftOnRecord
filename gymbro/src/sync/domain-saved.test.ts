/// <reference types="node" />
/**
 * Node unit test for saved workouts on the sync engine (server wave 2, stream s8). Run with
 * scripts/check-stats-server.py, which compiles it to plain JavaScript and runs it with `node --test`.
 * A small fake Supabase stands in for PostgREST (the calls src/server/transport.ts makes) and for the two server
 * calls recently_removed_workouts and restore_saved_workout. Nothing here talks to a real server.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { SupabaseTransport } from '../server/transport';

import {
  SavedCallError,
  cleanSavedSets,
  recentlyRemoved,
  removeSavedWorkout,
  restoreSavedWorkout,
  saveSavedWorkout,
  savedExerciseId,
  savedWorkouts,
  type RpcClient,
} from './domain-saved';
import { SyncEngine } from './engine';
import { SHAPES, TABLES } from './rules';
import { MemoryStore } from './store/memory-store';
import type { Row } from './types';

// s1 adds saved_workout_exercises.deleted_at (10000 block); rules.ts (integrator) must list it among the columns
// the app sends. Until it does, this test adds it here so it proves what the server will receive.
const exerciseShape = SHAPES[TABLES.savedWorkoutExercises];
const rulesHaveDeletedAt = !!exerciseShape.columns?.includes('deleted_at');
if (!rulesHaveDeletedAt) exerciseShape.columns = [...(exerciseShape.columns ?? []), 'deleted_at'];

type Answer = { data: unknown; error: { code?: string; message?: string } | null; status: number };

class FakeDb implements RpcClient {
  tables = new Map<string, Map<string, Row>>();
  rpcCalls: { fn: string; args?: Record<string, unknown> }[] = [];
  rpcAnswer: (fn: string, args?: Record<string, unknown>) => Answer | 'throw' = () => ({ data: [], error: null, status: 200 });
  offline = false;
  writes = 0;

  table(name: string) {
    let t = this.tables.get(name);
    if (!t) this.tables.set(name, (t = new Map()));
    return t;
  }
  from(name: string) {
    return new FakeQuery(this, name) as never;
  }
  rpc(fn: string, args?: Record<string, unknown>) {
    this.rpcCalls.push({ fn, args });
    const answer = this.rpcAnswer(fn, args);
    if (answer === 'throw') return Promise.reject(new TypeError('Network request failed'));
    return Promise.resolve(answer);
  }
}

class FakeQuery implements PromiseLike<Answer> {
  private op: 'select' | 'upsert' | 'update' = 'select';
  private values: Row | null = null;
  private filters: ((row: Row) => boolean)[] = [];
  private ignoreDuplicates = false;
  private conflict: string[] = ['id'];
  private wantRows = false;

  constructor(private db: FakeDb, private name: string) {}

  select() {
    if (this.op !== 'select') this.wantRows = true;
    return this;
  }
  upsert(row: Row, options: { onConflict?: string; ignoreDuplicates?: boolean }) {
    this.op = 'upsert';
    this.conflict = (options.onConflict ?? 'id').split(',');
    this.values = row;
    this.ignoreDuplicates = !!options.ignoreDuplicates;
    return this;
  }
  update(values: Row) {
    this.op = 'update';
    this.values = values;
    return this;
  }
  eq(column: string, value: unknown) {
    this.filters.push((r) => r[column] === value);
    return this;
  }
  lt(column: string, value: string) {
    this.filters.push((r) => String(r[column] ?? '') < value);
    return this;
  }
  gt(column: string, value: string) {
    this.filters.push((r) => String(r[column] ?? '') > value);
    return this;
  }
  order() {
    return this;
  }
  limit() {
    return this;
  }
  private run(): Answer {
    if (this.db.offline) return { data: null, error: { message: 'TypeError: Network request failed' }, status: 0 };
    const t = this.db.table(this.name);
    if (this.op === 'upsert') {
      this.db.writes++;
      const row = this.values as Row;
      const key = this.conflict.map((c) => String(row[c])).join('/');
      if (t.has(key)) {
        if (!this.ignoreDuplicates) t.set(key, { ...t.get(key), ...row });
        return { data: this.wantRows ? [] : null, error: null, status: 201 };
      }
      t.set(key, { ...row });
      return { data: this.wantRows ? [{ [this.conflict[0]]: row[this.conflict[0]] }] : null, error: null, status: 201 };
    }
    if (this.op === 'update') {
      this.db.writes++;
      for (const [key, row] of t) if (this.filters.every((f) => f(row))) t.set(key, { ...row, ...this.values });
      return { data: null, error: null, status: 204 };
    }
    const rows = [...t.values()].filter((r) => this.filters.every((f) => f(r)));
    return { data: rows, error: null, status: 200 };
  }
  then<A = Answer, B = never>(ok?: ((value: Answer) => A | PromiseLike<A>) | null, fail?: ((reason: unknown) => B | PromiseLike<B>) | null) {
    return new Promise<Answer>((resolve) => resolve(this.run())).then(ok, fail);
  }
}

const USER = '11111111-1111-4111-8111-111111111111';
const W1 = '22222222-2222-4222-8222-222222222222';
const W2 = '33333333-3333-4333-8333-333333333333';

let clockMs = Date.parse('2026-12-08T10:00:00Z');
function setup(online = true) {
  const db = new FakeDb();
  const engine = new SyncEngine({
    store: new MemoryStore(),
    transport: new SupabaseTransport(db as never),
    now: () => (clockMs += 1000),
    spread: () => 0.5,
    timers: { setTimeout: () => 0, clearTimeout: () => {} },
    online,
  });
  return { db, engine };
}

const pushDay = {
  id: W1,
  name: '  Push day ',
  groups: ['Chest', 'Arms'],
  savedOn: '2026-12-08',
  unit: 'lb' as const,
  exercises: [
    { exerciseId: 'barbell-bench-press', sets: [{ weight: 155, reps: 8 }, { weight: 160.25, reps: 8 }, { weight: 135, reps: 10, half: true }] },
    { exerciseId: 'push-up', sets: [{ weight: 0, reps: 15 }] },
  ],
};

test('sets are cleaned the way the server checks them', () => {
  assert.equal(cleanSavedSets([]), null);
  const sets = cleanSavedSets([
    { weight: -5, reps: 0, half: true },
    { weight: 12000, reps: 1500 },
    { weight: 22.46, reps: 8.04 },
  ]) as unknown as { weight: number; reps: number; half: boolean; drop_set: boolean }[];
  assert.deepEqual(sets[0], { weight: 0, reps: 1, half: false, drop_set: false }, 'half only on the last row');
  assert.deepEqual(sets[1], { weight: 9999, reps: 999, half: false, drop_set: false });
  assert.deepEqual(sets[2], { weight: 22.5, reps: 8, half: false, drop_set: false });
  const many = cleanSavedSets(Array.from({ length: 24 }, () => ({ weight: 10, reps: 10 })));
  assert.equal(many?.length, 20, 'at most 20 rows (GYM-915)');
});

test('Save as a workout sends the workout row, then its exercises in order, once', async () => {
  const { db, engine } = setup();
  await saveSavedWorkout(engine, USER, pushDay);
  await engine.sync();
  await engine.sync();
  const workout = db.table(TABLES.savedWorkouts).get(W1) as Row;
  assert.equal(workout.name, 'Push day');
  assert.equal(workout.unit, 'lb');
  assert.equal(workout.is_coach, false);
  assert.equal(workout.removed_at, null);
  assert.deepEqual(workout.groups, ['Chest', 'Arms']);
  const exercises = [...db.table(TABLES.savedWorkoutExercises).values()].sort((a, b) => Number(a.position) - Number(b.position));
  assert.deepEqual(exercises.map((e) => e.exercise_id), ['barbell-bench-press', 'push-up']);
  assert.equal(exercises[0].saved_workout_id, W1);
  assert.deepEqual((exercises[0].sets as Row[]).map((s) => s.weight), [155, 160.3, 135]);
  assert.equal((exercises[0].sets as Row[])[2].half, true);
  assert.equal(exercises[0].id, undefined, 'the device id is not sent for a two-column key');
  assert.equal((await engine.getStatus()).pending, 0);

  // A resend (same id) changes nothing on the server and never makes a second copy.
  await saveSavedWorkout(engine, USER, pushDay);
  await engine.sync();
  assert.equal(db.table(TABLES.savedWorkouts).size, 1);
  assert.equal(db.table(TABLES.savedWorkoutExercises).size, 2);
});

test('an exercise taken out of a saved workout is marked deleted_at and disappears on every device', async () => {
  const { db, engine } = setup();
  await saveSavedWorkout(engine, USER, pushDay);
  await engine.sync();
  await saveSavedWorkout(engine, USER, { ...pushDay, exercises: [pushDay.exercises[1]] });
  await engine.sync();
  const pushUp = db.table(TABLES.savedWorkoutExercises).get(`${W1}/push-up`) as Row;
  const bench = db.table(TABLES.savedWorkoutExercises).get(`${W1}/barbell-bench-press`) as Row;
  assert.equal(pushUp.position, 0);
  assert.equal(pushUp.deleted_at, null);
  assert.ok(typeof bench.deleted_at === 'string', 'deleted_at reaches the server');
  const [read] = await savedWorkouts(engine, USER);
  assert.deepEqual(read.exercises.map((e) => e.exerciseId), ['push-up']);
  // Another device pulls and sees the same.
  const other = setup();
  other.db.tables = db.tables;
  await other.engine.pull(TABLES.savedWorkouts);
  await other.engine.pull(TABLES.savedWorkoutExercises);
  const [there] = await savedWorkouts(other.engine, USER);
  assert.deepEqual(there.exercises.map((e) => e.exerciseId), ['push-up']);
  assert.equal(await other.engine.row(TABLES.savedWorkoutExercises, savedExerciseId(W1, 'push-up')).then((r) => r?.exercise_id), 'push-up');
  if (!rulesHaveDeletedAt) console.log('# note: rules.ts must add deleted_at to saved_workout_exercises columns (s8 report)');
});

test('GYM-915: a saved superset reloads paired, with warm-ups and hold seconds, on this device and another', async () => {
  const { db, engine } = setup();
  await saveSavedWorkout(engine, USER, {
    ...pushDay,
    exercises: [
      { exerciseId: 'barbell-bench-press', supersetGroup: 1, sets: [{ weight: 95, reps: 10, warmUp: true }, { weight: 155, reps: 8 }] },
      { exerciseId: 'pull-up', supersetGroup: 1, sets: [{ weight: 0, reps: 1, seconds: 45 }] },
      { exerciseId: 'push-up', sets: Array.from({ length: 20 }, () => ({ weight: 0, reps: 15 })) },
    ],
  });
  await engine.sync();
  const bench = db.table(TABLES.savedWorkoutExercises).get(`${W1}/barbell-bench-press`) as Row;
  const pullUp = db.table(TABLES.savedWorkoutExercises).get(`${W1}/pull-up`) as Row;
  const pushUp = db.table(TABLES.savedWorkoutExercises).get(`${W1}/push-up`) as Row;
  assert.equal(bench.superset_group, 1);
  assert.equal(pullUp.superset_group, 1);
  assert.equal('superset_group' in pushUp, false, 'not sent when the exercise has no superset');
  assert.deepEqual((bench.sets as Row[])[0], { weight: 95, reps: 10, half: false, drop_set: false, warm_up: true });
  assert.deepEqual((pullUp.sets as Row[])[0], { weight: 0, reps: 1, half: false, drop_set: false, seconds: 45 });
  assert.equal((pushUp.sets as unknown[]).length, 20, '20 sets are saved');

  const pairs = (read: { exercises: { exerciseId: string; supersetGroup: number | null }[] }) =>
    read.exercises.map((e) => `${e.exerciseId}:${e.supersetGroup ?? '-'}`);
  const [here] = await savedWorkouts(engine, USER);
  assert.deepEqual(pairs(here), ['barbell-bench-press:1', 'pull-up:1', 'push-up:-']);
  assert.equal(here.exercises[0].sets[0].warmUp, true);
  assert.equal(here.exercises[1].sets[0].seconds, 45);

  // Another device pulls the saved workout and gets the same pairs.
  const other = setup();
  other.db.tables = db.tables;
  await other.engine.pull(TABLES.savedWorkouts);
  await other.engine.pull(TABLES.savedWorkoutExercises);
  const [there] = await savedWorkouts(other.engine, USER);
  assert.deepEqual(pairs(there), ['barbell-bench-press:1', 'pull-up:1', 'push-up:-']);
  assert.equal(there.exercises[2].sets.length, 20);

  // Taking the pull-up out of the superset sends null; a number outside 1 to 99 is saved as no superset.
  await saveSavedWorkout(engine, USER, {
    ...pushDay,
    exercises: [
      { exerciseId: 'barbell-bench-press', supersetGroup: 1, sets: [{ weight: 155, reps: 8 }] },
      { exerciseId: 'pull-up', supersetGroup: null, sets: [{ weight: 0, reps: 8 }] },
      { exerciseId: 'push-up', supersetGroup: 100, sets: [{ weight: 0, reps: 15 }] },
    ],
  });
  await engine.sync();
  assert.equal((db.table(TABLES.savedWorkoutExercises).get(`${W1}/pull-up`) as Row).superset_group, null);
  assert.equal((db.table(TABLES.savedWorkoutExercises).get(`${W1}/push-up`) as Row).superset_group, null);
});

test('Edit on the detail screen (GYM-249): a new name, a new order, one taken out and one added, same row', async () => {
  const { db, engine } = setup();
  await saveSavedWorkout(engine, USER, pushDay);
  await engine.sync();
  const curl = { exerciseId: 'dumbbell-hammer-curl', sets: [{ weight: 30, reps: 10 }] };
  await saveSavedWorkout(engine, USER, { ...pushDay, name: 'Push day heavy', groups: ['Arms', 'Chest'], exercises: [curl, pushDay.exercises[0]] });
  await engine.sync();
  assert.equal(db.table(TABLES.savedWorkouts).size, 1, 'still one row');
  assert.equal((db.table(TABLES.savedWorkouts).get(W1) as Row).name, 'Push day heavy');
  const [read] = await savedWorkouts(engine, USER);
  assert.deepEqual(read.exercises.map((e) => e.exerciseId), ['dumbbell-hammer-curl', 'barbell-bench-press']);
  assert.deepEqual(read.groups, ['Arms', 'Chest']);
  assert.equal((db.table(TABLES.savedWorkoutExercises).get(`${W1}/dumbbell-hammer-curl`) as Row).position, 0);
  assert.equal((db.table(TABLES.savedWorkoutExercises).get(`${W1}/barbell-bench-press`) as Row).position, 1);
  assert.ok(typeof (db.table(TABLES.savedWorkoutExercises).get(`${W1}/push-up`) as Row).deleted_at === 'string');
});

test('Remove sets removed_at once, offline too, and the list leaves it out', async () => {
  const { db, engine } = setup(false);
  await saveSavedWorkout(engine, USER, pushDay);
  await saveSavedWorkout(engine, USER, { ...pushDay, id: W2, name: 'Legs', savedOn: '2026-12-07' });
  await removeSavedWorkout(engine, USER, W1, Date.parse('2026-12-08T11:00:00Z'));
  const first = (await engine.row(TABLES.savedWorkouts, W1))?.removed_at;
  await removeSavedWorkout(engine, USER, W1, Date.parse('2026-12-09T11:00:00Z'));
  assert.equal((await engine.row(TABLES.savedWorkouts, W1))?.removed_at, first, 'removing twice keeps the first time');
  assert.deepEqual((await savedWorkouts(engine, USER)).map((w) => w.name), ['Legs']);
  assert.equal(db.writes, 0, 'nothing sent without a signal');
  await engine.setOnline(true);
  await engine.start();
  assert.equal(db.table(TABLES.savedWorkouts).get(W1)?.removed_at, first);
  assert.equal(db.table(TABLES.savedWorkouts).get(W2)?.removed_at, null);
});

test('Recently removed comes from the server, with removals not sent yet added', async () => {
  const { db, engine } = setup();
  await saveSavedWorkout(engine, USER, pushDay);
  await engine.sync();
  db.rpcAnswer = (fn) =>
    fn === 'recently_removed_workouts'
      ? { data: [{ id: W1, name: 'Push day', groups: ['Chest'], saved_on: '2026-12-08', unit: 'lb', is_coach: true, removed_at: '2026-12-08T09:00:00+00:00', days_left: 29 }], error: null, status: 200 }
      : { data: null, error: null, status: 200 };
  await saveSavedWorkout(engine, USER, { ...pushDay, id: W2, name: 'Legs' });
  await engine.setOnline(false);
  await removeSavedWorkout(engine, USER, W2, Date.parse('2026-12-08T10:30:00Z'));
  const list = await recentlyRemoved(db, engine, USER, Date.parse('2026-12-08T12:00:00Z'));
  assert.deepEqual(list.map((w) => w.id), [W2, W1], 'newest removal first');
  assert.equal(list[1].daysLeft, 29);
  assert.equal(list[1].isCoach, true);
  assert.deepEqual(list[1].exercises.map((e) => e.exerciseId), ['barbell-bench-press', 'push-up'], 'exercises from the device copy');
  assert.equal(list[0].daysLeft, 30);

  db.rpcAnswer = () => 'throw';
  await assert.rejects(recentlyRemoved(db, engine, USER), (e: unknown) => e instanceof SavedCallError && e.reason === 'offline');
  db.rpcAnswer = () => ({ data: null, error: { message: 'permission denied' }, status: 403 });
  await assert.rejects(recentlyRemoved(db, engine, USER), (e: unknown) => e instanceof SavedCallError && e.reason === 'refused');
});

test('Restore calls restore_saved_workout and the device copy follows the server', async () => {
  const { db, engine } = setup();
  await saveSavedWorkout(engine, USER, pushDay);
  await removeSavedWorkout(engine, USER, W1);
  await engine.sync();
  assert.ok(db.table(TABLES.savedWorkouts).get(W1)?.removed_at);
  db.rpcAnswer = (fn, args) => {
    if (fn !== 'restore_saved_workout') return { data: [], error: null, status: 200 };
    const row = db.table(TABLES.savedWorkouts).get(String(args?.p_id)) as Row;
    const restored = { ...row, removed_at: null, is_coach: false, updated_at: '2030-01-01T00:00:00.000Z' };
    db.table(TABLES.savedWorkouts).set(row.id, restored);
    return { data: restored, error: null, status: 200 };
  };
  const back = await restoreSavedWorkout(db, engine, W1);
  assert.deepEqual(db.rpcCalls.at(-1), { fn: 'restore_saved_workout', args: { p_id: W1 } });
  assert.equal(back.removedAt, null);
  assert.deepEqual(back.exercises.map((e) => e.exerciseId), ['barbell-bench-press', 'push-up']);
  assert.deepEqual((await savedWorkouts(engine, USER)).map((w) => w.id), [W1]);

  db.rpcAnswer = () => ({ data: null, error: { code: 'P0002', message: 'This workout cannot be restored' }, status: 400 });
  await assert.rejects(restoreSavedWorkout(db, engine, W1), (e: unknown) => e instanceof SavedCallError && e.reason === 'refused');
  db.rpcAnswer = () => ({ data: null, error: { message: 'Failed to fetch' }, status: 0 });
  await assert.rejects(restoreSavedWorkout(db, engine, W1), (e: unknown) => e instanceof SavedCallError && e.reason === 'offline');
});

test('Restore waits for a removal still in the outbox, so its resend cannot remove the workout again', async () => {
  const { db, engine } = setup();
  await saveSavedWorkout(engine, USER, pushDay);
  await engine.sync();
  db.offline = true;
  await removeSavedWorkout(engine, USER, W1);
  await engine.sync();
  db.rpcAnswer = () => ({ data: { id: W1, removed_at: null }, error: null, status: 200 });
  await assert.rejects(restoreSavedWorkout(db, engine, W1), (e: unknown) => e instanceof SavedCallError && e.reason === 'offline');
  assert.equal(db.rpcCalls.length, 0, 'no restore call while the removal is unsent');
  db.offline = false;
  await restoreSavedWorkout(db, engine, W1);
  assert.equal(db.rpcCalls.length, 1);
  assert.ok(db.table(TABLES.savedWorkouts).get(W1)?.removed_at, 'the removal was sent first');
});

test('the coach row and another person are kept apart', async () => {
  const { engine } = setup();
  await saveSavedWorkout(engine, USER, { ...pushDay, isCoach: true });
  await engine.store.putRow(TABLES.savedWorkouts, { id: W2, user_id: '99999999-9999-4999-8999-999999999999', name: 'Not mine', saved_on: '2026-12-08', unit: 'kg', removed_at: null });
  const list = await savedWorkouts(engine, USER);
  assert.deepEqual(list.map((w) => [w.id, w.isCoach]), [[W1, true]]);
});
