/// <reference types="node" />
/**
 * Node unit test for past workouts on the sync engine (GYM-912): a workout logged for a missed day while offline is
 * sent once when the signal comes back, a lost answer and a resend keep one copy, an edit changes the same rows,
 * and remove and Undo mark the session. A fake server keeps rows by id, like PostgREST upserts on the primary key.
 * Run with scripts/check-past-workouts.py (10 times).
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { pastSessionId, pastStart, removePastWorkout, restorePastWorkout, savePastWorkout, type PastWorkoutInput } from './domain-past';
import { SyncEngine } from './engine';
import { SERVER_COLUMNS, TABLES } from './rules';
import { MemoryStore } from './store/memory-store';
import type { Change, Row, SendResult, Transport } from './types';

class FakeServer implements Transport {
  tables = new Map<string, Map<string, Row>>();
  online = true;
  /** Save the row but lose the answer (the phone hears nothing and tries again). */
  loseNextAnswers = 0;
  sends = 0;

  table(name: string) {
    let t = this.tables.get(name);
    if (!t) this.tables.set(name, (t = new Map()));
    return t;
  }
  async send(change: Change): Promise<SendResult> {
    this.sends++;
    if (!this.online) return { ok: false, retry: true, error: 'Network request failed' };
    const t = this.table(change.table);
    if (change.kind === 'delete') t.delete(change.rowId);
    else t.set(change.rowId, { ...(t.get(change.rowId) ?? {}), ...change.row!, id: change.rowId });
    if (this.loseNextAnswers > 0) {
      this.loseNextAnswers--;
      return { ok: false, retry: true, error: 'answer lost' };
    }
    return { ok: true };
  }
  async pull() {
    return { ok: true as const, rows: [] };
  }
  live(name: string) {
    return [...this.table(name).values()].filter((row) => !row.deleted_at);
  }
}

const noTimers = { setTimeout: () => 0, clearTimeout: () => {} };

function setup() {
  const server = new FakeServer();
  let time = Date.parse('2026-12-12T18:00:00Z');
  const engine = new SyncEngine({ store: new MemoryStore(), transport: server, now: () => time, spread: () => 0.5, timers: noTimers, online: true });
  const tick = (ms: number) => (time += ms);
  return { server, engine, tick, now: () => time };
}

/** Sends until nothing is waiting (moving the clock past each retry time). */
async function drain(engine: SyncEngine, tick: (ms: number) => number) {
  for (let i = 0; i < 20; i++) {
    await engine.sync();
    if ((await engine.outbox.all()).filter((c) => c.state === 'waiting').length === 0) return;
    tick(10 * 60_000);
  }
}

const workout: PastWorkoutInput = {
  key: 'logged-abc',
  day: '2026-12-08',
  name: 'Missed Tuesday',
  groups: ['Chest'],
  unit: 'kg',
  exercises: [
    { id: 'barbell-bench-press', sets: [{ weight: 60, reps: 8 }, { weight: 60, reps: 8 }, { weight: 62.5, reps: 6 }] },
    { id: 'pull-up', sets: [{ weight: 0, reps: 10 }] },
  ],
};

test('logged offline, sent once when the signal is back', async () => {
  const { server, engine, tick, now } = setup();
  server.online = false;
  await savePastWorkout(engine, 'user-1', workout, now());
  await engine.sync();
  assert.equal(server.live(TABLES.setLogs).length, 0);
  server.online = true;
  await drain(engine, tick);
  const sessions = server.live(TABLES.workoutInProgress);
  assert.equal(sessions.length, 1);
  assert.equal(sessions[0].id, pastSessionId('user-1', 'logged-abc'));
  assert.equal(sessions[0].status, 'finished');
  assert.equal(sessions[0].day, '2026-12-08');
  assert.equal(server.live(TABLES.sessionExercises).length, 2);
  const sets = server.live(TABLES.setLogs);
  assert.equal(sets.length, 4);
  assert.ok(sets.every((s) => s.done === true && s.logged_at === sessions[0].started_at && s.unit === 'kg'));
  assert.deepEqual(
    sets.filter((s) => s.exercise_id === 'barbell-bench-press').map((s) => s.weight),
    [60, 60, 62.5]
  );
});

test('Ryan 2026-12-12: an added or edited past workout counts on the leaderboards; the 20 lb hold stays with the server', async () => {
  const { server, engine, tick, now } = setup();
  await savePastWorkout(engine, 'user-1', workout, now());
  await drain(engine, tick);
  // An edit too: the third bench set goes from 62.5 kg to 100 kg (far over the earlier best).
  const edited = { ...workout, exercises: [{ id: 'barbell-bench-press', sets: [{ weight: 60, reps: 8 }, { weight: 60, reps: 8 }, { weight: 100, reps: 6 }] }, workout.exercises[1]] };
  await savePastWorkout(engine, 'user-1', edited, now());
  await drain(engine, tick);
  const sessions = server.live(TABLES.workoutInProgress);
  const sets = server.live(TABLES.setLogs);
  // The rows are ordinary finished-workout rows, the ones the leaderboard job reads (services/crates/worker ranks.rs:
  // done sets, not deleted, of a session in_progress, finished or stopped, with a logged_at in the last 5 years).
  assert.equal(sessions[0].status, 'finished');
  assert.equal(sets.length, 4);
  assert.ok(sets.every((s) => s.done === true && typeof s.logged_at === 'string' && !s.deleted_at));
  assert.ok(sets.every((s) => Date.parse(String(s.logged_at)) <= now() && Date.parse(String(s.logged_at)) > now() - 1825 * 86_400_000));
  assert.ok(sets.some((s) => s.weight === 100));
  // Nothing marks them as typed in later, so nothing can leave them off a board.
  for (const row of [...sessions, ...sets, ...server.live(TABLES.sessionExercises)]) {
    for (const column of Object.keys(row)) assert.ok(!/backfill|manual|typed|source|exclude|leaderboard/i.test(column), `${column} would mark a past workout`);
  }
  // The cheat hold is the server's alone: the app never sends held_for_review, so a past lift more than 20 lb over
  // the previous best is held for review like any other lift (CLAUDE.md, Competitions).
  assert.ok(SERVER_COLUMNS.has('held_for_review'));
  assert.ok(sets.every((s) => !('held_for_review' in s)));
});

test('a lost answer and saving twice keep one copy', async () => {
  const { server, engine, tick, now } = setup();
  server.loseNextAnswers = 3;
  await savePastWorkout(engine, 'user-1', workout, now());
  await savePastWorkout(engine, 'user-1', workout, now());
  await drain(engine, tick);
  assert.equal(server.live(TABLES.workoutInProgress).length, 1);
  assert.equal(server.live(TABLES.sessionExercises).length, 2);
  assert.equal(server.live(TABLES.setLogs).length, 4);
});

test('an edit changes the same rows: a set, an exercise taken off, fewer sets, a new day', async () => {
  const { server, engine, tick, now } = setup();
  await savePastWorkout(engine, 'user-1', workout, now());
  await drain(engine, tick);
  const firstTime = server.live(TABLES.setLogs)[0].logged_at;
  tick(60_000);
  await savePastWorkout(
    engine,
    'user-1',
    { ...workout, day: '2026-12-07', exercises: [{ id: 'barbell-bench-press', sets: [{ weight: 80, reps: 6 }, { weight: 60, reps: 8 }] }] },
    now()
  );
  await drain(engine, tick);
  const sessions = server.live(TABLES.workoutInProgress);
  assert.equal(sessions.length, 1);
  assert.equal(sessions[0].day, '2026-12-07');
  assert.deepEqual(
    server.live(TABLES.sessionExercises).map((r) => r.exercise_id),
    ['barbell-bench-press']
  );
  const sets = server.live(TABLES.setLogs).sort((a, b) => Number(a.set_number) - Number(b.set_number));
  assert.deepEqual(
    sets.map((s) => [s.set_number, s.weight, s.reps]),
    [
      [1, 80, 6],
      [2, 60, 8],
    ]
  );
  // A set that already had a time keeps it (the server never lets a checked set's time change).
  assert.equal(sets[0].logged_at, firstTime);
  // Every row the server holds for the workout is still one per id: removed ones are marked, never doubled.
  assert.equal(server.table(TABLES.setLogs).size, 4);
});

test('GYM-912 validation F3: editing a workout with 15 sets keeps all 15 on the server, and 11, 20 sets too', async () => {
  const many = (n: number) => Array.from({ length: n }, (_, i) => ({ weight: 60 + i, reps: 8 }));
  for (const n of [10, 11, 15, 20]) {
    const { server, engine, tick, now } = setup();
    const first: PastWorkoutInput = { key: `many-${n}`, day: '2026-12-08', name: 'Many sets', groups: ['Chest'], unit: 'lb', exercises: [{ id: 'barbell-bench-press', sets: many(n) }] };
    await savePastWorkout(engine, 'user-1', first, now());
    await drain(engine, tick);
    assert.equal(server.live(TABLES.setLogs).length, n, `${n} sets saved once`);
    // Edit one weight and save again, as the editor does.
    tick(60_000);
    const edited = { ...first, exercises: [{ id: 'barbell-bench-press', sets: many(n).map((s, i) => (i === 0 ? { ...s, weight: 70 } : s)) }] };
    await savePastWorkout(engine, 'user-1', edited, now());
    await drain(engine, tick);
    const all = [...server.table(TABLES.setLogs).values()];
    assert.equal(server.live(TABLES.setLogs).length, n, `${n} sets live after the edit`);
    assert.deepEqual(all.filter((row) => row.deleted_at).map((row) => row.set_number), [], `no set of ${n} is marked deleted`);
    assert.equal(all.find((row) => row.set_number === 1)?.weight, 70);
    // Saving again with fewer sets still removes only the ones past the end.
    tick(60_000);
    await savePastWorkout(engine, 'user-1', { ...first, exercises: [{ id: 'barbell-bench-press', sets: many(n).slice(0, 3) }] }, now());
    await drain(engine, tick);
    assert.equal(server.live(TABLES.setLogs).length, 3, `${n} sets cut to 3`);
  }
});

test('remove and Undo', async () => {
  const { server, engine, tick, now } = setup();
  assert.equal(await removePastWorkout(engine, 'user-1', 'logged-none', now()), null);
  await savePastWorkout(engine, 'user-1', workout, now());
  await removePastWorkout(engine, 'user-1', 'logged-abc', now());
  await drain(engine, tick);
  assert.equal(server.live(TABLES.workoutInProgress).length, 0);
  await restorePastWorkout(engine, 'user-1', 'logged-abc');
  await drain(engine, tick);
  assert.equal(server.live(TABLES.workoutInProgress).length, 1);
  assert.equal(server.live(TABLES.setLogs).length, 4);
});

test('the start of a past workout is noon of its day, or now when that is still to come', () => {
  const now = Date.now();
  const past = pastStart('2026-01-05', now);
  assert.equal(new Date(past).getHours(), 12);
  assert.equal(new Date(past).getDate(), 5);
  const future = pastStart('2999-01-01', now);
  assert.equal(future, new Date(now).toISOString());
});
