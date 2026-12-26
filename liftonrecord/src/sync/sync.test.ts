/// <reference types="node" />
/**
 * Node unit test for the data layer (GYM-18.6, 08.3, 44.2, 89.5, 92.3, 63.3). Run with scripts/check-sync.py,
 * which compiles src/sync and src/server to plain JavaScript and runs this file with `node --test`.
 * A fake Supabase (FakeDb below) behaves like PostgREST for the calls src/server/transport.ts makes, and can
 * drop the signal, fail with a busy server, or save a row and then lose the answer (the classic duplicate maker).
 * Nothing here talks to a real server.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { SupabaseTransport, classify } from '../server/transport';
import { forceServerSwitch, isServerOn, serverConfig } from '../server/switch';

import { FIRST_WAIT_MS, LONGEST_WAIT_MS, waitAfter } from './backoff';
import {
  commentState,
  compareFromRows,
  daysBetween,
  favoriteId,
  lastTimeFromRows,
  loadHistory,
  renameWorkout,
  workoutsFromSessions,
  logPickedSet,
  recordsFromRows,
  sessionExerciseId,
  setId,
  starredExercises,
  syncStars,
  workoutOnDevice,
  type DoneSet,
  type HistorySession,
  likeComment,
  logSet,
  plannedSessionId,
  postComment,
  saveStandard,
  saveTodayPicks,
  saveWorkoutInProgress,
  stableId,
  stopWorkout,
  discardWorkout,
  todayPicks,
  unlikeComment,
  workoutInProgress,
} from './domain';
import { PENDING, SyncEngine } from './engine';
import { Outbox } from './outbox';
import { isId, newId } from './ids';
import { TABLES, forServer, merge } from './rules';
import { KeyValueStore } from './store/kv-store';
import { MemoryStore } from './store/memory-store';
import type { Row } from './types';

// ---- a fake Supabase ----------------------------------------------------------------------------------------

type Fault = 'none' | 'offline' | 'busy' | 'lost-answer' | 'forbidden';

class FakeDb {
  tables = new Map<string, Map<string, Row>>();
  faults: Fault[] = [];
  calls = 0;
  /** Seeded random faults: chance 0 to 1 that a call fails, and which way. */
  random: { chance: number; next: () => number } | null = null;
  /** When set, the fake stamps updated_at itself on every insert and update, as the real training_touch trigger does. */
  serverStamp: (() => string) | null = null;

  table(name: string) {
    let t = this.tables.get(name);
    if (!t) this.tables.set(name, (t = new Map()));
    return t;
  }

  nextFault(): Fault {
    this.calls++;
    if (this.faults.length) return this.faults.shift() as Fault;
    if (this.random && this.random.next() < this.random.chance) {
      const r = this.random.next();
      return r < 0.4 ? 'offline' : r < 0.7 ? 'busy' : 'lost-answer';
    }
    return 'none';
  }

  from(name: string) {
    return new FakeQuery(this, name) as never;
  }
}

type Answer = { data: unknown; error: { code?: string; message?: string } | null; status: number };

class FakeQuery implements PromiseLike<Answer> {
  private op: 'select' | 'upsert' | 'update' | 'delete' = 'select';
  private values: Row | null = null;
  private filters: ((row: Row) => boolean)[] = [];
  private ignoreDuplicates = false;
  private conflict: string[] = ['id'];
  private wantRows = false;
  private max = Infinity;

  constructor(private db: FakeDb, private name: string) {}

  select() {
    if (this.op === 'select') this.op = 'select';
    else this.wantRows = true;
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
  delete() {
    this.op = 'delete';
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
  lte(column: string, value: string) {
    this.filters.push((r) => String(r[column] ?? '') <= value);
    return this;
  }
  gt(column: string, value: string) {
    this.filters.push((r) => String(r[column] ?? '') > value);
    return this;
  }
  order() {
    return this;
  }
  limit(n: number) {
    this.max = n;
    return this;
  }

  private run(): Answer {
    const fault = this.op === 'select' ? 'none' : this.db.nextFault();
    if (fault === 'offline') return { data: null, error: { message: 'TypeError: Network request failed' }, status: 0 };
    if (fault === 'busy') return { data: null, error: { message: 'busy' }, status: 503 };
    if (fault === 'forbidden') return { data: null, error: { code: '42501', message: 'row level security' }, status: 403 };
    const t = this.db.table(this.name);
    let answer: Answer;
    if (this.op === 'upsert') {
      const row = this.values as Row;
      // Rows are kept by their key columns, like the table's primary key (one column: its value; several: joined by '/').
      const key = this.conflict.map((c) => String(row[c])).join('/');
      if (t.has(key)) {
        if (!this.ignoreDuplicates) t.set(key, { ...t.get(key), ...row });
        answer = { data: this.wantRows ? [] : null, error: null, status: 201 };
      } else {
        const saved = this.db.serverStamp ? { ...row, updated_at: this.db.serverStamp() } : { ...row };
        t.set(key, saved);
        answer = { data: this.wantRows ? [{ [this.conflict[0]]: row[this.conflict[0]], updated_at: saved.updated_at }] : null, error: null, status: 201 };
      }
    } else if (this.op === 'update') {
      const changed: Row[] = [];
      for (const [key, row] of t)
        if (this.filters.every((f) => f(row))) {
          const next = { ...row, ...this.values, ...(this.db.serverStamp ? { updated_at: this.db.serverStamp() } : {}) };
          t.set(key, next);
          changed.push(next);
        }
      answer = { data: this.wantRows ? changed : null, error: null, status: this.wantRows ? 200 : 204 };
    } else if (this.op === 'delete') {
      for (const [key, row] of [...t]) if (this.filters.every((f) => f(row))) t.delete(key);
      answer = { data: null, error: null, status: 204 };
    } else {
      const rows = [...t.values()]
        .filter((r) => this.filters.every((f) => f(r)))
        .sort((a, b) => String(a.updated_at).localeCompare(String(b.updated_at)))
        .slice(0, this.max);
      answer = { data: rows, error: null, status: 200 };
    }
    // The server saved it, but the answer never reached the phone: the phone must send it again.
    if (fault === 'lost-answer') throw new Error('connection reset after the server saved');
    return answer;
  }

  then<A = Answer, B = never>(ok?: ((value: Answer) => A | PromiseLike<A>) | null, fail?: ((reason: unknown) => B | PromiseLike<B>) | null) {
    return new Promise<Answer>((resolve) => resolve(this.run())).then(ok, fail);
  }
}

// ---- helpers ------------------------------------------------------------------------------------------------

function seeded(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 1_000_000) / 1_000_000;
  };
}

class Clock {
  t = Date.parse('2026-12-08T10:00:00Z');
  now = () => this.t;
  advance(ms: number) {
    this.t += ms;
  }
}

const noTimers = { setTimeout: () => 0, clearTimeout: () => {} };

function setup(options: { store?: MemoryStore | KeyValueStore; db?: FakeDb; online?: boolean } = {}) {
  const db = options.db ?? new FakeDb();
  const clock = new Clock();
  const engine = new SyncEngine({
    store: options.store ?? new MemoryStore(),
    transport: new SupabaseTransport(db as never),
    now: clock.now,
    spread: () => 0.5,
    timers: noTimers,
    online: options.online ?? true,
  });
  return { db, clock, engine };
}

/** Keeps syncing (moving the clock past each retry wait) until the outbox is empty. */
async function drain(engine: SyncEngine, clock: Clock, maxRounds = 500) {
  for (let i = 0; i < maxRounds; i++) {
    const waiting = (await engine.outbox.all()).filter((c) => c.state === 'waiting');
    if (waiting.length === 0) return i;
    clock.advance(LONGEST_WAIT_MS);
    await engine.sync();
  }
  throw new Error('outbox never emptied');
}

const USER = '11111111-1111-4111-8111-111111111111';
const OTHER_DEVICE_TIME = '2030-01-01T00:00:00.000Z';

// ---- the switch -----------------------------------------------------------------------------------------------

test('the server switch is off by default and with a half-filled .env', () => {
  delete process.env.EXPO_PUBLIC_USE_SERVER;
  delete process.env.EXPO_PUBLIC_SUPABASE_URL;
  delete process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  forceServerSwitch(undefined);
  assert.equal(isServerOn(), false, 'off with nothing set');
  forceServerSwitch(true);
  assert.equal(isServerOn(), false, 'forcing on without an address and key stays off');
  forceServerSwitch(undefined);
  process.env.EXPO_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = 'anon';
  assert.equal(isServerOn(), false, 'address and key alone do not turn it on');
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = '';
  process.env.EXPO_PUBLIC_USE_SERVER = '1';
  assert.equal(isServerOn(), false, 'switch on but no key stays off');
  assert.equal(serverConfig(), null);
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = 'anon';
  assert.equal(isServerOn(), true, 'on only with the switch, the address and the key');
  delete process.env.EXPO_PUBLIC_USE_SERVER;
  delete process.env.EXPO_PUBLIC_SUPABASE_URL;
  delete process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
});

// ---- ids and waits --------------------------------------------------------------------------------------------

test('device-made ids are uuids and do not repeat', () => {
  const seen = new Set<string>();
  for (let i = 0; i < 5000; i++) {
    const id = newId();
    assert.ok(isId(id), id);
    seen.add(id);
  }
  assert.equal(seen.size, 5000);
  assert.equal(stableId('w/e/1'), stableId('w/e/1'));
  assert.notEqual(stableId('w/e/1'), stableId('w/e/2'));
  assert.ok(isId(stableId('w/e/1')), stableId('w/e/1'));
});

test('retry waits grow and stop at the longest wait', () => {
  let last = 0;
  for (let n = 1; n <= 8; n++) {
    const w = waitAfter(n, 0.5);
    assert.ok(w > last, `wait ${n} (${w}) grows past ${last}`);
    last = w;
  }
  assert.equal(waitAfter(1, 0.5), FIRST_WAIT_MS);
  for (let n = 1; n <= 40; n++) for (const s of [0, 0.5, 0.999]) assert.ok(waitAfter(n, s) <= LONGEST_WAIT_MS);
});

// ---- no duplicates on retry ----------------------------------------------------------------------------------

for (let run = 1; run <= 10; run++) {
  test(`run ${run}: 30 sets logged offline reach the server once each through a flaky signal`, async () => {
    const { db, clock, engine } = setup({ online: false });
    await engine.start();
    const workoutId = newId();
    const ids: string[] = [];
    for (let i = 0; i < 30; i++) {
      const row = await logSet(engine, USER, {
        sessionId: workoutId,
        exerciseId: `ex-${i % 5}`,
        setNumber: (i % 6) + 1,
        weight: 50 + i,
        unit: 'kg',
        reps: 10,
        doneAt: clock.now(),
      });
      ids.push(row.id);
    }
    assert.equal(db.table(TABLES.setLogs).size, 0, 'nothing sent while offline');
    assert.equal(engine.getStatus().pending, 30);
    // Signal back, but it drops, the server is busy, or answers get lost after saving, about half the time.
    db.random = { chance: 0.5, next: seeded(run * 7919) };
    await engine.setOnline(true);
    await drain(engine, clock);
    const server = db.table(TABLES.setLogs);
    assert.equal(server.size, 30, `exactly 30 rows on the server (calls made: ${db.calls})`);
    for (const id of ids) assert.ok(server.has(id), `set ${id} arrived`);
    assert.equal(engine.getStatus().pending, 0);
    for (const row of await engine.rows(TABLES.setLogs)) assert.ok(!row[PENDING], 'no row still marked as sending');
  });
}

test('a send whose answer was lost is sent again and still saved once', async () => {
  const { db, clock, engine } = setup();
  db.faults = ['lost-answer', 'lost-answer', 'none'];
  const row = await logSet(engine, USER, { sessionId: newId(), exerciseId: 'bench', setNumber: 1, weight: 60, unit: 'kg', reps: 8, doneAt: clock.now() });
  await engine.sync();
  assert.equal(db.table(TABLES.setLogs).size, 1, 'saved on the first try even though the phone did not hear back');
  await drain(engine, clock);
  assert.equal(db.table(TABLES.setLogs).size, 1);
  assert.equal(db.calls >= 3, true);
  assert.equal((await engine.outbox.all()).length, 0);
  assert.ok(db.table(TABLES.setLogs).has(row.id));
});

test('logging the same set twice (same id) keeps one row', async () => {
  const { db, engine } = setup();
  const id = newId();
  const set = { id, sessionId: newId(), exerciseId: 'squat', setNumber: 1, weight: 100, unit: 'kg' as const, reps: 5, doneAt: 0 };
  await logSet(engine, USER, set);
  await logSet(engine, USER, set);
  await engine.sync();
  await logSet(engine, USER, set);
  await engine.sync();
  assert.equal(db.table(TABLES.setLogs).size, 1);
  assert.equal((await engine.rows(TABLES.setLogs)).length, 1);
});

test('retries wait longer each time and send at once when the signal comes back', async () => {
  const { db, clock, engine } = setup();
  await engine.start();
  db.faults = ['offline', 'offline', 'offline'];
  await logSet(engine, USER, { sessionId: newId(), exerciseId: 'row', setNumber: 1, weight: 40, unit: 'lb', reps: 12, doneAt: 0 });
  await engine.sync();
  const waits: number[] = [];
  for (let i = 0; i < 2; i++) {
    const [change] = await engine.outbox.all();
    waits.push(change.nextTryAt - clock.now());
    await engine.sync(); // too early: nothing is sent
    assert.equal(db.table(TABLES.setLogs).size, 0);
    clock.advance(change.nextTryAt - clock.now());
    await engine.sync();
  }
  const [change] = await engine.outbox.all();
  waits.push(change.nextTryAt - clock.now());
  assert.ok(waits[0] < waits[1] && waits[1] < waits[2], `waits grow: ${waits.join(', ')}`);
  assert.equal(change.attempts, 3);
  // Going offline and back online does not wait for the retry time.
  await engine.setOnline(false);
  await engine.setOnline(true);
  assert.equal(db.table(TABLES.setLogs).size, 1);
  assert.equal((await engine.outbox.all()).length, 0);
});

test('a change the server refuses for good is kept as stuck and not retried', async () => {
  const { db, clock, engine } = setup();
  db.faults = ['forbidden'];
  await postComment(engine, USER, 'bench', 'hello');
  await engine.sync();
  clock.advance(LONGEST_WAIT_MS * 3);
  const before = db.calls;
  await engine.sync();
  assert.equal(db.calls, before, 'no further sends');
  assert.equal(engine.getStatus().stuck, 1);
  assert.equal(engine.getStatus().pending, 0);
  assert.equal(classify({ data: null, error: { code: '42501' }, status: 403 }).ok, false);
  assert.deepEqual(classify({ data: null, error: { message: 'x' }, status: 0 }), { ok: false, retry: true, error: '0  x' });
});

// ---- the conflict rules ---------------------------------------------------------------------------------------

test('newest change wins: an old edit sent late does not overwrite a newer one', async () => {
  const { db, clock, engine } = setup({ online: false });
  await engine.start();
  await saveTodayPicks(engine, USER, { day: '2026-12-08', groups: ['Chest'], exercises: ['bench'] });
  // Meanwhile another device saved a newer choice on the server.
  const planned = plannedSessionId(USER, '2026-12-08');
  db.table(TABLES.todayPicks).set(planned, { id: planned, user_id: USER, status: 'planned', day: '2026-12-08', groups: ['Legs'], updated_at: OTHER_DEVICE_TIME });
  await engine.setOnline(true);
  await drain(engine, clock);
  assert.deepEqual(db.table(TABLES.todayPicks).get(planned)?.groups, ['Legs'], 'the newer server row stays');
  await engine.pull(TABLES.todayPicks);
  assert.deepEqual((await todayPicks(engine, USER, '2026-12-08'))?.groups, ['Legs'], 'the device takes the newer row');
});

test('newest change wins: a newer device edit replaces an older server row', async () => {
  const { db, clock, engine } = setup();
  db.table(TABLES.workoutSettings).set(USER, { id: USER, user_id: USER, standard_sets: 4, standard_reps: 10, updated_at: '2020-01-01T00:00:00.000Z' });
  await saveStandard(engine, USER, { sets: 5, reps: 8, useLastTime: true, useStandard: true });
  await drain(engine, clock);
  const row = db.table(TABLES.workoutSettings).get(USER);
  assert.equal(row?.standard_sets, 5);
  assert.equal(row?.standard_reps, 8);
});

function pickedOnServer(db: FakeDb, sessionId: string) {
  return [...db.table(TABLES.sessionExercises).values()]
    .filter((r) => r.session_id === sessionId && !r.deleted_at)
    .sort((a, b) => Number(a.position) - Number(b.position))
    .map((r) => r.exercise_id);
}

test('five quick edits to today picks offline become one send per row with the last state', async () => {
  const { db, clock, engine } = setup({ online: false });
  await engine.start();
  for (let i = 1; i <= 5; i++) {
    clock.advance(1000);
    await saveTodayPicks(engine, USER, { day: '2026-12-08', groups: ['Chest'], exercises: Array.from({ length: i }, (_, k) => `ex-${k}`) });
  }
  // The session row edited five times is one change; each picked exercise is one row.
  assert.equal((await engine.outbox.all()).length, 6);
  await engine.setOnline(true);
  assert.equal(db.calls, 6, 'one insert per row');
  assert.equal(pickedOnServer(db, plannedSessionId(USER, '2026-12-08')).length, 5);
});

test('an edit made while a send is on its way is sent too', async () => {
  const db = new FakeDb();
  const clock = new Clock();
  const store = new MemoryStore();
  let editDuringSend: (() => Promise<void>) | null = null;
  const real = new SupabaseTransport(db as never);
  const engine = new SyncEngine({
    store,
    now: clock.now,
    timers: noTimers,
    transport: {
      async send(change) {
        if (editDuringSend) {
          const edit = editDuringSend;
          editDuringSend = null;
          await edit();
        }
        return real.send(change);
      },
      pull: (t, s) => real.pull(t, s),
    },
  });
  await saveTodayPicks(engine, USER, { day: 'd', groups: ['Chest'], exercises: ['a'] });
  editDuringSend = async () => {
    clock.advance(1000);
    await saveTodayPicks(engine, USER, { day: 'd', groups: ['Chest'], exercises: ['a', 'b'] });
  };
  await engine.sync();
  await drain(engine, clock);
  assert.deepEqual(pickedOnServer(db, plannedSessionId(USER, 'd')), ['a', 'b']);
});

test('server facts always win: the app never sends them and takes the server value', async () => {
  const { db, engine } = setup();
  await assert.rejects(engine.write(TABLES.entitlements, { user_id: USER, plan: 'pro' }));
  await assert.rejects(engine.write(TABLES.accountRoles, { user_id: USER, role: 'developer' }));
  // A profile edit never carries the plan or developer status to the server.
  assert.deepEqual(forServer({ id: 'p', name: 'Ryan', plan: 'pro', is_developer: true, _pending: true }), { id: 'p', name: 'Ryan' });
  await engine.write(TABLES.profiles, { id: USER, name: 'Big', plan: 'pro', is_developer: true });
  await engine.sync();
  const sent = db.table(TABLES.profiles).get(USER);
  assert.equal(sent?.plan, undefined);
  assert.equal(sent?.is_developer, undefined);
  // Even when the device copy is newer and still unsent, the server's plan replaces it.
  const local: Row = { id: USER, name: 'Newer', plan: 'pro', updated_at: OTHER_DEVICE_TIME };
  const kept = merge(TABLES.profiles, local, { id: USER, name: 'Old', plan: 'free', updated_at: '2026-01-01T00:00:00Z' }, true);
  assert.equal(kept.name, 'Newer');
  assert.equal(kept.plan, 'free');
  const fact = merge(TABLES.entitlements, { id: 'e', plan: 'pro', updated_at: OTHER_DEVICE_TIME }, { id: 'e', plan: 'free' }, false);
  assert.equal(fact.plan, 'free');
});

test('added-only rows are never overwritten by a resend', async () => {
  const { db, engine } = setup();
  const id = newId();
  db.table(TABLES.comments).set(id, { id, user_id: USER, body: 'original', held_for_review: false });
  await engine.write(TABLES.comments, { id, user_id: USER, exercise_id: 'bench', body: 'changed' });
  await engine.sync();
  assert.equal(db.table(TABLES.comments).get(id)?.body, 'original');
  assert.equal(db.table(TABLES.comments).size, 1);
});

// ---- ticket flows ----------------------------------------------------------------------------------------------

test('GYM-63.3: a comment written offline shows as Sending, then posted once', async () => {
  const { db, engine } = setup({ online: false });
  await engine.start();
  await assert.rejects(postComment(engine, USER, 'bench', '   '), /Type a comment first/);
  const row = await postComment(engine, USER, 'bench', '<b>keep elbows in</b>');
  assert.equal(commentState(row), 'sending');
  assert.equal(await engine.isPending(TABLES.comments, row.id), true);
  await engine.setOnline(true);
  const after = await engine.row(TABLES.comments, row.id);
  assert.ok(after);
  assert.equal(commentState(after), 'posted');
  assert.equal(db.table(TABLES.comments).size, 1);
  assert.equal(db.table(TABLES.comments).get(row.id)?.body, '<b>keep elbows in</b>', 'text kept exactly as typed');
});

test('GYM-92.3: the workout in progress survives a restart, and stopping twice never doubles a set', async () => {
  const storage = new Map<string, string>();
  const textStorage = {
    getItem: (k: string) => storage.get(k) ?? null,
    setItem: (k: string, v: string) => void storage.set(k, v),
    removeItem: (k: string) => void storage.delete(k),
  };
  const db = new FakeDb();
  const first = setup({ store: new KeyValueStore(textStorage), db, online: false });
  const workoutId = newId();
  await saveWorkoutInProgress(first.engine, USER, {
    id: workoutId,
    day: '2026-12-08',
    name: '',
    groups: ['Chest', 'Arms'],
    startedAt: first.clock.now(),
    currentExercise: 'bench',
    sets: {
      bench: [
        { weight: 60, unit: 'kg', reps: 10, done: true },
        { weight: 65, unit: 'kg', reps: 8, done: true },
        { weight: 70, unit: 'kg', reps: 6, done: false },
      ],
      curl: [{ weight: 15, unit: 'kg', reps: 12, done: true }],
    },
  });
  // The app is closed and opened again: a new engine over the same storage.
  const second = setup({ store: new KeyValueStore(textStorage), db, online: false });
  const resumed = await workoutInProgress(second.engine, USER);
  assert.equal(resumed?.id, workoutId);
  assert.deepEqual(resumed?.groups, ['Chest', 'Arms']);
  assert.equal((await second.engine.outbox.all()).length, 7, 'the unsent workout (session, 2 exercises, 4 set rows) is still in the outbox');
  const stopped = await stopWorkout(second.engine, USER, workoutId, 'stopped', second.clock.now());
  assert.equal(stopped.saved, 3, 'three checked sets saved');
  // Stopped again (a double tap, or on a second device) before anything was sent.
  await stopWorkout(second.engine, USER, workoutId, 'stopped', second.clock.now());
  await second.engine.start();
  await second.engine.setOnline(true);
  await drain(second.engine, second.clock);
  const checked = () => [...db.table(TABLES.setLogs).values()].filter((r) => r.done).length;
  assert.equal(db.table(TABLES.setLogs).size, 4, 'every set row once, the unchecked one too');
  assert.equal(checked(), 3);
  assert.equal(db.table(TABLES.workoutInProgress).get(workoutId)?.status, 'stopped');
  assert.equal(await workoutInProgress(second.engine, USER), undefined, 'no workout in progress after the stop');
  // A second device that stops the same workout sends the same set ids: still three rows.
  const third = setup({ db });
  await third.engine.store.putRow(TABLES.workoutInProgress, (await second.engine.row(TABLES.workoutInProgress, workoutId)) as Row);
  await stopWorkout(third.engine, USER, workoutId, 'stopped', third.clock.now());
  await drain(third.engine, third.clock);
  assert.equal(db.table(TABLES.setLogs).size, 4);
  assert.equal(checked(), 3);
});

test("Cancel, don't save workout: a finished workout and its sets are removed on the server too", async () => {
  const db = new FakeDb();
  const phone = setup({ db });
  const at = phone.clock.now();
  const sets = { bench: [{ weight: 60, unit: 'kg' as const, reps: 10, done: true }, { weight: 65, unit: 'kg' as const, reps: 8, done: false }] };
  const ids = ['00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-0000000000a2'];
  for (const id of ids) {
    await saveWorkoutInProgress(phone.engine, USER, { id, day: '2026-12-21', name: '', groups: ['Chest'], startedAt: at, currentExercise: 'bench', sets });
    await stopWorkout(phone.engine, USER, id, 'finished', at + 1000);
  }
  await drain(phone.engine, phone.clock);
  // GYM-344: a name typed after Finish reaches the server and changes nothing else.
  const session = () => db.table(TABLES.workoutInProgress).get(ids[1]) as Row;
  const before = { ...session() };
  await renameWorkout(phone.engine, USER, ids[1], ' Push day ');
  await drain(phone.engine, phone.clock);
  assert.equal(session().name, 'Push day');
  for (const key of ['status', 'finished_at', 'started_at', 'day']) assert.equal(session()[key], before[key], `${key} stays`);
  await discardWorkout(phone.engine, USER, ids[0], phone.clock.now());
  await discardWorkout(phone.engine, USER, ids[0], phone.clock.now());
  await drain(phone.engine, phone.clock);
  const live = (table: string, key: string, id: string) => [...db.table(table).values()].filter((r) => r[key] === id && !r.deleted_at).length;
  assert.equal(live(TABLES.workoutInProgress, 'id', ids[0]), 0);
  assert.equal(live(TABLES.setLogs, 'session_id', ids[0]), 0);
  assert.equal(live(TABLES.sessionExercises, 'session_id', ids[0]), 0);
  await renameWorkout(phone.engine, USER, ids[0], 'Too late');
  await drain(phone.engine, phone.clock);
  assert.equal(live(TABLES.workoutInProgress, 'id', ids[0]), 0, 'a name typed too late does not bring it back');
  assert.equal(live(TABLES.workoutInProgress, 'id', ids[1]), 1, 'the other workout stays');
  assert.equal(live(TABLES.setLogs, 'session_id', ids[1]), 2);
});

test('GYM-44.2 and GYM-89.5: picks and the standard pulled on a new device', async () => {
  const db = new FakeDb();
  const phone = setup({ db });
  await saveTodayPicks(phone.engine, USER, { day: '2026-12-08', groups: ['Back'], exercises: ['row', 'pulldown'] });
  await saveStandard(phone.engine, USER, { sets: 4, reps: 10, useLastTime: true, useStandard: false });
  await drain(phone.engine, phone.clock);
  const tablet = setup({ db });
  await tablet.engine.pull(TABLES.todayPicks);
  await tablet.engine.pull(TABLES.sessionExercises);
  await tablet.engine.pull(TABLES.workoutSettings);
  assert.deepEqual((await todayPicks(tablet.engine, USER, '2026-12-08'))?.exercises, ['row', 'pulldown']);
  const standard = await tablet.engine.row(TABLES.workoutSettings, USER);
  assert.equal(standard?.standard_sets, 4);
  // GYM-89.5: the two switches travel too (use_last_time and use_standard, migration 10000).
  assert.equal(standard?.use_last_time, true);
  assert.equal(standard?.use_standard, false);
  assert.equal(db.table(TABLES.workoutSettings).get(USER)?.id, undefined, 'workout_settings is keyed by user_id, no id sent');
  // A second pull with nothing new changes nothing.
  assert.equal((await tablet.engine.pull(TABLES.todayPicks)).merged, 0);
});

test('a removal sent twice is harmless', async () => {
  const { db, clock, engine } = setup();
  await likeComment(engine, USER, 'c1');
  await engine.sync();
  assert.equal(db.table(TABLES.commentLikes).size, 1);
  assert.deepEqual(db.table(TABLES.commentLikes).get('c1'), { comment_id: 'c1' }, 'only the comment id is sent');
  db.faults = ['lost-answer'];
  await unlikeComment(engine, 'c1');
  await drain(engine, clock);
  assert.equal(db.table(TABLES.commentLikes).size, 0);
  assert.equal((await engine.outbox.all()).length, 0);
});

test('rows reach the server with the real table and column names (supabase/SHAPES.md, migrations)', async () => {
  const { db, engine } = setup();
  const session = newId();
  await logSet(engine, USER, { sessionId: session, exerciseId: 'bench', setNumber: 2, weight: 135, unit: 'lb', reps: 8, doneAt: 0 });
  await postComment(engine, USER, 'bench', 'nice', undefined, 'parent-1');
  await engine.sync();
  const [set] = [...db.table('set_logs').values()];
  assert.deepEqual(
    Object.keys(set).sort(),
    ['done', 'exercise_id', 'half', 'id', 'logged_at', 'reps', 'session_id', 'set_number', 'unit', 'updated_at', 'user_id', 'weight']
  );
  assert.equal(set.logged_at, '1970-01-01T00:00:00.000Z');
  const [comment] = [...db.table('exercise_comments').values()];
  // Only the columns the app is granted: the server fills user_id from the sign-in.
  assert.deepEqual(Object.keys(comment).sort(), ['body', 'exercise_id', 'id', 'parent_comment_id']);
  // A planned set is not done and has no logged_at.
  const planned = forServer({ id: 'x', session_id: session, done: false, logged_at: null, _pending: true }, 'set_logs');
  assert.deepEqual(planned, { id: 'x', session_id: session, done: false, logged_at: null });
  // Picked exercises have no id column: the key is session and exercise.
  assert.deepEqual(
    forServer({ id: 'device', session_id: session, exercise_id: 'bench', position: 0, user_id: USER }, 'session_exercises'),
    { session_id: session, exercise_id: 'bench', position: 0, user_id: USER }
  );
});

// ---- server wave 2 (s7): stars, flags, history paging, order of rows ----------------------------------------

test('s7: the standard sends use_last_time and use_standard (no underscore) in whole numbers', async () => {
  const { db, engine } = setup();
  await saveStandard(engine, USER, { sets: 4.5, reps: 10, useLastTime: false, useStandard: true });
  await engine.sync();
  const row = db.table(TABLES.workoutSettings).get(USER) as Row;
  assert.deepEqual(Object.keys(row).sort(), ['standard_reps', 'standard_sets', 'use_last_time', 'use_standard', 'user_id']);
  assert.equal(row.use_last_time, false);
  assert.equal(row.use_standard, true);
  assert.equal(row.standard_sets, 5, 'the table keeps whole sets (1 to 10)');
});

test('s7: stars are added and removed with deleted_at, one row per person and exercise', async () => {
  const db = new FakeDb();
  const phone = setup({ db });
  assert.equal(await syncStars(phone.engine, USER, ['bench', 'pull-up']), 2);
  assert.equal(await syncStars(phone.engine, USER, ['bench', 'pull-up']), 0, 'nothing changed, nothing written');
  await phone.engine.sync();
  phone.clock.advance(1000);
  assert.equal(await syncStars(phone.engine, USER, ['bench', 'curl']), 2, 'curl starred, pull-up unstarred');
  await drain(phone.engine, phone.clock);
  const server = db.table(TABLES.favorites);
  assert.equal(server.size, 3, 'one row per exercise, the unstarred one kept with deleted_at');
  assert.ok(server.get(`${USER}/pull-up`)?.deleted_at, 'pull-up removed with deleted_at');
  assert.equal(server.get(`${USER}/bench`)?.deleted_at, null);
  assert.deepEqual(Object.keys(server.get(`${USER}/curl`) as Row).sort(), ['deleted_at', 'exercise_id', 'updated_at', 'user_id']);
  // Starring pull-up again brings the same row back.
  phone.clock.advance(1000);
  await syncStars(phone.engine, USER, ['bench', 'curl', 'pull-up']);
  await drain(phone.engine, phone.clock);
  assert.equal(server.size, 3);
  assert.equal(server.get(`${USER}/pull-up`)?.deleted_at, null);
  // A new device gets the live stars.
  const tablet = setup({ db });
  await tablet.engine.pull(TABLES.favorites);
  assert.deepEqual((await starredExercises(tablet.engine, USER)).sort(), ['bench', 'curl', 'pull-up']);
  assert.equal((await tablet.engine.row(TABLES.favorites, favoriteId(USER, 'bench')))?.exercise_id, 'bench');
});

test('s7: an exercise is always picked into session_exercises before its first set row', async () => {
  const { db, clock, engine } = setup({ online: false });
  await engine.start();
  const session = newId();
  await saveWorkoutInProgress(engine, USER, {
    id: session, day: '2026-12-08', name: '', groups: ['Chest'], startedAt: clock.now(), currentExercise: '',
    sets: { bench: [{ weight: 60, unit: 'kg', reps: 10, done: true }] },
  });
  // A swap mid-workout: a set logged for an exercise that is not in the session yet.
  await logPickedSet(engine, USER, { sessionId: session, exerciseId: 'dip', setNumber: 1, weight: 0, unit: 'kg', reps: 12 });
  const order = (await engine.outbox.all()).map((c) => `${c.table}:${String(c.row?.exercise_id ?? c.row?.status ?? '')}`);
  assert.deepEqual(order, ['workout_sessions:in_progress', 'session_exercises:bench', 'set_logs:bench', 'session_exercises:dip', 'set_logs:dip']);
  assert.equal((await engine.row(TABLES.sessionExercises, sessionExerciseId(session, 'dip')))?.position, 1);
  // The fake server checks the foreign keys the real one has: a set row needs its session and its exercise.
  const sent: string[] = [];
  const realFrom = db.from.bind(db);
  db.from = ((name: string) => {
    sent.push(name);
    return realFrom(name);
  }) as never;
  await engine.setOnline(true);
  await drain(engine, clock);
  assert.ok(sent.indexOf('session_exercises') < sent.indexOf('set_logs'), 'the pick reaches the server before the set');
  assert.equal(db.table(TABLES.setLogs).size, 2);
  // Logging again for an exercise already picked adds no second pick.
  await logPickedSet(engine, USER, { sessionId: session, exerciseId: 'dip', setNumber: 2, weight: 0, unit: 'kg', reps: 10 });
  assert.equal((await engine.outbox.all()).filter((c) => c.table === TABLES.sessionExercises).length, 0);
});

test('s7: sets keep their order, removed sets are marked removed, a checked set keeps its time, swaps stay', async () => {
  const { db, clock, engine } = setup();
  const session = newId();
  const base = { id: session, day: '2026-12-08', name: 'Push', groups: ['Chest'], startedAt: clock.now(), currentExercise: 'bench' };
  const set = (weight: number, done = false) => ({ weight, unit: 'lb' as const, reps: 8, done });
  await saveWorkoutInProgress(engine, USER, { ...base, order: ['bench', 'fly'], now: clock.now(), sets: { bench: [set(135, true), set(145), set(155)], fly: [set(30)] } });
  await drain(engine, clock);
  const firstTime = db.table(TABLES.setLogs).get(setId(session, 'bench', 1))?.logged_at;
  assert.ok(firstTime, 'a checked set has a time');
  clock.advance(60_000);
  // One fewer set on bench, fly swapped out for dip with a checked set on fly kept.
  await saveWorkoutInProgress(engine, USER, {
    ...base, order: ['bench', 'dip'], swappedOut: ['fly'], now: clock.now(),
    sets: { bench: [set(135, true), set(145, true)], fly: [set(30, true)], dip: [set(0)] },
  });
  await drain(engine, clock);
  const server = db.table(TABLES.setLogs);
  assert.equal(server.get(setId(session, 'bench', 1))?.logged_at, firstTime, 'the first checked set keeps its time');
  assert.notEqual(server.get(setId(session, 'bench', 2))?.logged_at, firstTime, 'a newly checked set gets the time it was checked');
  assert.ok(server.get(setId(session, 'bench', 3))?.deleted_at, 'the third bench set is marked removed');
  assert.equal(server.get(setId(session, 'fly', 1))?.done, true, 'the swapped-out exercise keeps its checked set');
  const picks = db.table(TABLES.sessionExercises);
  assert.equal(picks.get(`${session}/fly`)?.swapped_out, true);
  assert.equal(picks.get(`${session}/fly`)?.deleted_at, null, 'a swapped-out exercise is not removed (its sets count)');
  assert.equal(picks.get(`${session}/dip`)?.position, 1);
  // Saving the same state again sends nothing.
  await saveWorkoutInProgress(engine, USER, {
    ...base, order: ['bench', 'dip'], swappedOut: ['fly'], now: clock.now() + 5000,
    sets: { bench: [set(135, true), set(145, true)], fly: [set(30, true)], dip: [set(0)] },
  });
  assert.deepEqual((await engine.outbox.all()).map((c) => c.table), ['workout_sessions'], 'only the session row is written again');
  // Another device (after a sign-in pull) rebuilds the same workout.
  const tablet = setup({ db });
  await tablet.engine.pull(TABLES.workoutInProgress);
  await tablet.engine.pull(TABLES.sessionExercises);
  await tablet.engine.pull(TABLES.setLogs);
  const pulled = await workoutInProgress(tablet.engine, USER);
  const back = await workoutOnDevice(tablet.engine, pulled as Row);
  assert.deepEqual(back.order, ['bench', 'dip']);
  assert.deepEqual(back.swappedOut, ['fly']);
  assert.equal(back.name, 'Push');
  assert.equal(back.currentExercise, 'bench');
  assert.deepEqual(back.sets.bench.map((s) => [s.weight, s.done]), [[135, true], [145, true]], 'removed sets are not brought back');
  assert.equal(back.startedAt, base.startedAt);
});

test('s7: history reads finished workouts page by page, newest first, one line per exercise', async () => {
  const sessions: HistorySession[] = [];
  // 45 finished workouts, newest first: day 2026-12-07 back. Each has bench; every 10th also has squat.
  for (let i = 0; i < 45; i++) {
    const day = new Date(Date.parse('2026-12-07T00:00:00Z') - i * 86_400_000).toISOString().slice(0, 10);
    const sets: (DoneSet & { id: string })[] = [
      { id: `a${i}`, exercise_id: 'bench', set_number: 1, weight: 100 + i, unit: 'lb', reps: 8, done: true },
      { id: `b${i}`, exercise_id: 'bench', set_number: 2, weight: 110 + i, unit: 'lb', reps: 6, done: true },
      { id: `c${i}`, exercise_id: 'bench', set_number: 3, weight: 200, unit: 'lb', reps: 1, done: false },
    ];
    if (i % 10 === 9) sets.push({ id: `d${i}`, exercise_id: 'squat', set_number: 1, weight: 100, unit: 'kg', reps: 5, done: true, half: true });
    if (i === 30) sets.push({ id: 'e', exercise_id: 'curl', set_number: 1, weight: 20, unit: 'kg', reps: 10, done: true });
    sessions.push({ id: `s${i}`, day, status: 'finished', set_logs: sets, session_exercises: i === 30 ? [{ exercise_id: 'curl', deleted_at: '2026-01-01' }] : [] });
  }
  const asked: [number, number][] = [];
  const fetchPage = async (from: number, to: number) => {
    asked.push([from, to]);
    return { data: sessions.slice(from, to + 1), error: null };
  };
  const first = await loadHistory(fetchPage, { today: '2026-12-08', pageSize: 20, want: 2 });
  assert.ok(first.ok);
  assert.deepEqual(asked, [[0, 19]], 'two exercises found on the first page: one read');
  assert.deepEqual(first.items.map((h) => h.exerciseId), ['bench', 'squat']);
  assert.deepEqual(first.items.map((h) => h.daysAgo), [1, 10]);
  const bench = first.items[0];
  assert.equal(bench.sets, 2, 'only checked sets count');
  assert.equal(bench.weight, 110, 'the heaviest checked set');
  assert.equal(bench.reps, 6);
  assert.equal(bench.unit, 'lb');
  assert.equal(first.items[1].sets, 0.5, 'a half set counts 0.5');
  assert.equal(first.items[1].kg, 100);
  assert.equal(first.more, true);
  // The next pages carry on from there, without repeating exercises; curl was removed from its workout.
  const seen = new Set(first.items.map((h) => h.exerciseId));
  const rest = await loadHistory(fetchPage, { today: '2026-12-08', pageSize: 20, want: 10, startPage: first.nextPage, seen });
  assert.ok(rest.ok);
  assert.deepEqual(asked.slice(1), [[20, 39], [40, 59]]);
  assert.deepEqual(rest.items, [], 'nothing new: bench and squat already listed, curl does not count');
  assert.equal(rest.more, false, 'the last page was short');
  const failed = await loadHistory(async () => ({ data: null, error: { message: 'offline' } }), { today: '2026-12-08' });
  assert.deepEqual(failed, { ok: false, error: 'offline' });
  assert.equal(daysBetween('2026-11-30', '2026-12-08'), 8);
});

test('GYM-344: past workouts come back whole, with their names, whatever was done since', async () => {
  const set = (id: string, exercise_id: string, set_number: number, more = {}) => ({ id, exercise_id, set_number, weight: 100, unit: 'lb', reps: 8, done: true, ...more });
  const sessions = [
    { id: 's2', day: '2026-12-08', name: ' Push day ', started_at: '2026-12-08T10:00:00Z', finished_at: '2026-12-08T10:40:00Z', set_logs: [set('b', 'bench', 2), set('a', 'bench', 1), set('c', 'dip', 1, { done: false })] },
    { id: 's1', day: '2026-12-06', name: '', set_logs: [set('d', 'bench', 1), set('e', 'row', 1), set('f', 'curl', 1)], session_exercises: [{ exercise_id: 'curl', deleted_at: '2026-12-06' }] },
    { id: 's0', day: '2026-12-05', name: 'Empty', set_logs: [set('g', 'bench', 1, { done: false })] },
  ];
  const past = workoutsFromSessions(sessions, '2026-12-08');
  assert.deepEqual(past.map((w) => [w.id, w.name, w.daysAgo]), [['s2', 'Push day', 0], ['s1', '', 2]], 'one with nothing checked off is left out');
  assert.equal(past[0].finishedAt - past[0].startedAt, 40 * 60000);
  assert.deepEqual(past[0].exercises.map((e) => [e.exerciseId, e.sets.length]), [['bench', 2]]);
  assert.deepEqual(past[1].exercises.map((e) => e.exerciseId), ['bench', 'row'], 'bench stays in the older workout too');
  const loaded = await loadHistory(async () => ({ data: sessions, error: null }), { today: '2026-12-08' });
  assert.ok(loaded.ok);
  assert.deepEqual(loaded.workouts, past);
});

test('s7: last time, compare with last and records map from the server functions', () => {
  const last = lastTimeFromRows([
    { day: '2026-12-01', set_number: 1, weight: 60, unit: 'kg', reps: 10 },
    { day: '2026-12-01', set_number: 2, weight: 70, unit: 'kg', reps: 8 },
    { day: '2026-12-01', set_number: 3, weight: 70, unit: 'kg', reps: 6, half: true },
  ]);
  assert.deepEqual(last, { sets: 2.5, reps: 8, weight: 70, unit: 'kg', kg: 70, day: '2026-12-01' });
  assert.equal(lastTimeFromRows([]), undefined);
  const compared = compareFromRows([
    { exercise_id: 'bench', set_number: 1, weight: 135, unit: 'lb', reps: 8, prev_session_id: 's0', prev_weight: 130, prev_unit: 'lb', prev_reps: 8 },
    { exercise_id: 'fly', set_number: 1, weight: 30, unit: 'lb', reps: 12, prev_session_id: null, prev_weight: null, prev_unit: null, prev_reps: null },
  ]);
  assert.deepEqual(compared[0].prev, { sessionId: 's0', weight: 130, unit: 'lb', reps: 8 });
  assert.equal(compared[1].prev, null);
  assert.deepEqual(recordsFromRows([{ kind: 'heaviest', scope: 'best_ever', value: '140', previous_best: '135', unit: 'lb' }]), [
    { kind: 'heaviest', scope: 'best_ever', value: 140, previousBest: 135, unit: 'lb' },
  ]);
});

test('integrate: a set_logs pull brings down only the signed-in person\'s rows, never a friend\'s', async () => {
  const db = new FakeDb();
  const FRIEND = '22222222-2222-4222-8222-222222222222';
  db.table('set_logs').set('a', { id: 'a', user_id: USER, done: true, updated_at: '2026-12-08T10:00:00Z' });
  db.table('set_logs').set('b', { id: 'b', user_id: FRIEND, done: true, updated_at: '2026-12-08T10:00:01Z' });
  db.table('exercise_comments').set('c', { id: 'c', user_id: FRIEND, updated_at: '2026-12-08T10:00:02Z' });
  const transport = new SupabaseTransport(db as never, () => USER);
  const sets = await transport.pull('set_logs', '');
  assert.ok(sets.ok);
  assert.deepEqual(sets.rows.map((r) => r.id), ['a']);
  // Comments are public on an exercise: everyone's come down.
  const comments = await transport.pull('exercise_comments', '');
  assert.ok(comments.ok);
  assert.equal(comments.rows.length, 1);
  // With the default, the user id comes from the client's own session.
  const withSession = Object.assign(db, { auth: { getSession: async () => ({ data: { session: { user: { id: FRIEND } } } }) } });
  const friendView = await new SupabaseTransport(withSession as never).pull('set_logs', '');
  assert.ok(friendView.ok);
  assert.deepEqual(friendView.rows.map((r) => r.id), ['b']);
});

test('GYM-222: a quick second edit wins although the server stamped the first one later than the device clock', async () => {
  // The server stamps updated_at with its own clock (training_touch), here 200 ms ahead of the device. Save the
  // sets, then Finish 20 ms later: the Finish carries a device time earlier than the server's stamp of the save.
  const db = new FakeDb();
  let server = Date.parse('2026-12-08T10:00:00.200Z');
  db.serverStamp = () => new Date((server += 1)).toISOString().replace('Z', '123+00:00');
  // The device clock reads 10:03:59 when it pulls below (behind the server's 10:05 stamp of another device).
  const transport = new SupabaseTransport(db as never, () => USER, () => Date.parse('2026-12-08T10:03:59.000Z'));
  const base = { id: 's1', user_id: USER, status: 'in_progress', finished_at: null };
  assert.deepEqual(await transport.send({ kind: 'upsert', table: 'workout_sessions', rowId: 's1', row: { ...base, updated_at: '2026-12-08T10:00:00.000Z' } } as never), { ok: true });
  assert.deepEqual(await transport.send({ kind: 'upsert', table: 'workout_sessions', rowId: 's1', row: { ...base, current_exercise: 'fly', updated_at: '2026-12-08T10:00:00.010Z' } } as never), { ok: true });
  assert.deepEqual(
    await transport.send({ kind: 'upsert', table: 'workout_sessions', rowId: 's1', row: { ...base, status: 'finished', finished_at: '2026-12-08T10:00:00.020Z', updated_at: '2026-12-08T10:00:00.020Z' } } as never),
    { ok: true }
  );
  assert.equal(db.table('workout_sessions').get('s1')?.status, 'finished');
  // Another device writes after this one: an old resend from this device must still lose.
  db.table('workout_sessions').set('s1', { ...(db.table('workout_sessions').get('s1') as Row), status: 'stopped', updated_at: '2026-12-08T10:05:00.000123+00:00' });
  await transport.send({ kind: 'upsert', table: 'workout_sessions', rowId: 's1', row: { ...base, status: 'in_progress', updated_at: '2026-12-08T10:00:00.030Z' } } as never);
  assert.equal(db.table('workout_sessions').get('s1')?.status, 'stopped');
  // A row this device last saw in a pull counts too (a device clock behind the server's).
  await transport.pull('workout_sessions', '');
  // An older edit still waiting in the outbox (made offline before that pull) must not replace the newer row.
  await transport.send({ kind: 'upsert', table: 'workout_sessions', rowId: 's1', row: { ...base, status: 'in_progress', updated_at: '2026-12-08T10:00:00.040Z' } } as never);
  assert.equal(db.table('workout_sessions').get('s1')?.status, 'stopped', 'an edit made before the pull keeps the plain time rule');
  // An edit made after the pull (device time 10:04, still behind the server's stamp) was made on top of it and wins.
  await transport.send({ kind: 'upsert', table: 'workout_sessions', rowId: 's1', row: { ...base, status: 'finished', updated_at: '2026-12-08T10:04:00.000Z' } } as never);
  assert.equal(db.table('workout_sessions').get('s1')?.status, 'finished');
});

test('GYM-222: sync() called while a send runs returns only after a change queued meanwhile was sent', async () => {
  // Finish queues the finished session while the sets are still being sent, then awaits sync() and reads the
  // history. The joined sync used to return with the old send, before the Finish had been tried.
  const sent: string[] = [];
  let release: () => void = () => {};
  const gate = new Promise<void>((resolve) => (release = resolve));
  const transport = {
    async send(change: { rowId: string }) {
      if (sent.length === 0) await gate;
      sent.push(change.rowId);
      return { ok: true as const };
    },
    async pull() {
      return { ok: true as const, rows: [] };
    },
  };
  const clock = new Clock();
  const engine = new SyncEngine({ store: new MemoryStore(), transport: transport as never, now: clock.now, spread: () => 0.5, timers: noTimers, online: true });
  await engine.write('workout_sessions', { id: 's1', user_id: USER, status: 'in_progress' });
  const running = engine.sync();
  await engine.write('workout_sessions', { id: 's2', user_id: USER, status: 'finished' });
  const joined = engine.sync();
  let joinedDone = false;
  void joined.then(() => (joinedDone = true));
  release();
  await running;
  await joined;
  assert.ok(joinedDone);
  assert.deepEqual(sent, ['s1', 's2']);
});

test('GYM-222: a new edit folded into a change waiting out a retry time is sent at once', async () => {
  const { db, clock, engine } = setup();
  db.faults = ['offline', 'offline'];
  await engine.write('workout_sessions', { id: 's1', user_id: USER, status: 'in_progress' });
  await engine.sync();
  const [waiting] = await engine.outbox.all();
  assert.ok(waiting.nextTryAt > clock.now(), 'the failed send waits for a retry time');
  // Finish while it waits (the gateway is back, the device never saw the signal go).
  await engine.write('workout_sessions', { id: 's1', user_id: USER, status: 'finished' });
  await engine.sync(); // the second fault: still not there, and the wait grows from the attempts so far
  const [again] = await engine.outbox.all();
  assert.equal(again.attempts, 2);
  await engine.write('workout_sessions', { id: 's1', user_id: USER, status: 'finished', note: 'good' });
  await engine.sync();
  assert.equal(db.table('workout_sessions').get('s1')?.status, 'finished');
  assert.equal((await engine.outbox.all()).length, 0);
});

test('GYM-222: a send that failed with a storage error never leaves later joined sends answered without sending', async () => {
  const store = new MemoryStore();
  let breakNext = false;
  const real = store.outboxAll.bind(store);
  store.outboxAll = async () => {
    if (breakNext) {
      breakNext = false;
      throw new Error('storage error');
    }
    return real();
  };
  const sent: string[] = [];
  const transport = {
    async send(change: { rowId: string }) {
      sent.push(change.rowId);
      return { ok: true as const };
    },
    async pull() {
      return { ok: true as const, rows: [] };
    },
  };
  const outbox = new Outbox(store);
  await outbox.add('workout_sessions', 'upsert', 's1', { id: 's1', user_id: USER, status: 'in_progress' });
  breakNext = true;
  const failing = outbox.flush(transport as never);
  const joined = outbox.flush(transport as never);
  await assert.rejects(failing);
  await joined; // the extra send after the failed one
  assert.deepEqual(sent, ['s1']);
  await outbox.add('workout_sessions', 'upsert', 's2', { id: 's2', user_id: USER, status: 'in_progress' });
  breakNext = true;
  const second = outbox.flush(transport as never);
  const joinedAgain = outbox.flush(transport as never);
  await assert.rejects(second);
  await joinedAgain;
  assert.deepEqual(sent, ['s1', 's2']);
});
