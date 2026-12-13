/// <reference types="node" />
/**
 * Node unit test for what the phone remembers with the server switch off (GYM-257, GYM-258).
 * Run with `python3 scripts/check-remember.py unit [times]`, which compiles this file to plain JavaScript and runs
 * it with `node --test`. Nothing here needs a phone, a browser or a server.
 *
 * Every save and load round trip runs against all three local stores: memory, the web's key-value store over a
 * fake localStorage, and the phones' SqliteStore over a real SQLite database file (node's own sqlite), which is
 * closed and opened again the way closing and reopening the app does.
 */

import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';

import { favoriteLine, setsText, type HistoryEntry } from '../../home/history';
import type { FinishedWorkout, PlannedSet } from '../../state/today-workout';
import { localDay } from '../domain';
import { KeyValueStore, type TextStorage } from '../store/kv-store';
import { MemoryStore } from '../store/memory-store';
import { SqliteStore } from '../store/sqlite-store';
import type { LocalStore, Row } from '../types';

import { mergeHistory, phoneHistory, phoneLastSession } from './history';
import { PhoneMemory } from './phone-memory';
import { FINISHED_TABLE, REMEMBER_VERSION, STATE_TABLE, VERSION_KEY, migrate, picksExpired, readFinished, readSession, readSet, readToday, reopenPlan, type Stored } from './shape';

// ---- the three stores ---------------------------------------------------------------------------------------------

class FakeStorage implements TextStorage {
  items = new Map<string, string>();
  /** How many setItem calls fail next, as a full storage does. */
  failNext = 0;
  getItem(key: string) {
    return this.items.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    if (this.failNext > 0) {
      this.failNext -= 1;
      throw new Error('QuotaExceededError');
    }
    this.items.set(key, value);
  }
  removeItem(key: string) {
    this.items.delete(key);
  }
}

type Param = string | number | null;

/** The part of expo-sqlite's database that SqliteStore uses, on node's own SQLite. */
function sqliteDatabase(file: string) {
  const db = new DatabaseSync(file);
  return {
    raw: db,
    async execAsync(source: string) {
      db.exec(source);
    },
    async getFirstAsync<T>(source: string, ...params: Param[]) {
      return (db.prepare(source).get(...params) as T | undefined) ?? null;
    },
    async getAllAsync<T>(source: string, ...params: Param[]) {
      return db.prepare(source).all(...params) as T[];
    },
    async runAsync(source: string, ...params: Param[]) {
      db.prepare(source).run(...params);
    },
  };
}

type Kind = 'memory' | 'web' | 'phone';

/** A device: `open()` gives the local store again, the way reopening the app does. `close()` cleans up. */
function device(kind: Kind) {
  if (kind === 'memory') {
    const store = new MemoryStore();
    return { open: (): LocalStore => store, close: () => {}, storage: null, file: '' };
  }
  if (kind === 'web') {
    const storage = new FakeStorage();
    return { open: (): LocalStore => new KeyValueStore(storage), close: () => {}, storage, file: '' };
  }
  const dir = mkdtempSync(join(tmpdir(), 'gym-remember-'));
  const file = join(dir, 'gymbro-sync.db');
  const opened: DatabaseSync[] = [];
  return {
    open: (): LocalStore => {
      // A reopened app has a new connection; the last one is closed first.
      for (const db of opened.splice(0)) db.close();
      const db = sqliteDatabase(file);
      opened.push(db.raw);
      return new SqliteStore(async () => db as never);
    },
    close: () => {
      for (const db of opened.splice(0)) db.close();
      rmSync(dir, { recursive: true, force: true });
    },
    storage: null,
    file,
  };
}

const KINDS: Kind[] = ['memory', 'web', 'phone'];

// ---- sample data ---------------------------------------------------------------------------------------------------

const set = (weight: number, reps: number, done = false, half = false): PlannedSet => ({ weight, reps, done, ...(half ? { half: true } : {}) });

const DAY_MS = 86_400_000;
const NOON = new Date(2026, 11, 12, 12, 0, 0).getTime();

function workout(finishedAt: number, exercises: FinishedWorkout['exercises'], extra: Partial<FinishedWorkout> = {}): FinishedWorkout {
  return { name: '', groups: ['Chest'], finishedAt, startedAt: finishedAt - 45 * 60_000, exercises, ...extra };
}

const benchToday = workout(NOON, [
  { id: 'barbell-bench-press', name: 'Barbell Bench Press', sets: [set(185, 8, true), set(195, 6, true), set(205, 4, true), set(205, 4, false)] },
  { id: 'push-up', name: 'Push-up', sets: [set(0, 20, true), set(0, 15, true)] },
]);
const benchLastWeek = workout(NOON - 7 * DAY_MS, [
  { id: 'barbell-bench-press', name: 'Barbell Bench Press', sets: [set(175, 8, true), set(175, 8, true)] },
  { id: 'pull-up', name: 'Pull-up', sets: [set(0, 8, true), set(0, 6, true), set(0, 5, true, true)] },
]);

const sample = {
  session: {
    selectedGroups: ['Chest', 'Back'],
    starredGroups: ['Legs'],
    starredExercises: ['pull-up', 'barbell-bench-press'],
    pickedExercises: ['barbell-bench-press', 'push-up', 'pull-up'],
    workoutInProgress: true,
    unfinishedEarlier: false,
    workoutDay: '2026-12-12',
    picksDay: '2026-12-12',
    showPplTags: true,
    plannedDays: { '2026-12-13': ['Legs'] },
    coachOpened: true,
  },
  today: {
    name: 'Push day',
    sets: { 'barbell-bench-press': [set(185, 8, true), set(195, 6), set(205.5, 4, false, true)], 'push-up': [set(0, 20)] },
    currentExercise: 'push-up',
    startedAt: NOON - 600_000,
    standardSets: 4.5,
    standardReps: 8,
    standardRepsPerSet: [10, 8, 6, 4, 2],
    useLastTime: true,
    useStandard: false,
    units: 'kg' as const,
  },
  workoutScreen: { removed: { 'push-up': [set(0, 12)] }, swappedOut: ['cable-pushdown'] },
  settings: { goal: 'strength', style: 'pyramid' },
  stats: { saved: { 'today-1': { note: 'Felt strong', share: false } }, savedAs: { 'today-1': 'Push day' }, closed: ['today-1'] },
  savedWorkouts: {
    saved: [{ id: 'saved-1', name: 'Push day', groups: ['Chest'], savedOn: '2026-12-12', units: 'lb' as const, exercises: [{ id: 'barbell-bench-press', sets: [set(185, 8)] }] }],
    coachWorkout: null,
    removed: [],
    lastDone: { 'saved-1': '2026-12-12' },
  },
};

function saveAll(memory: PhoneMemory, finished: FinishedWorkout[] = [benchToday, benchLastWeek]) {
  memory.saveFinished(finished, () => 'lb');
  memory.saveSlice('today', sample.today);
  memory.saveSlice('workout_screen', sample.workoutScreen);
  memory.saveSlice('session', sample.session);
  memory.saveSlice('settings', sample.settings);
  memory.saveSlice('stats', sample.stats);
  memory.saveSlice('saved_workouts', sample.savedWorkouts);
  return memory.idle();
}

// ---- save and load round trips -------------------------------------------------------------------------------------

for (const kind of KINDS) {
  test(`${kind}: nothing saved yet is a fresh start`, async () => {
    const d = device(kind);
    try {
      const loaded = await new PhoneMemory(d.open()).load();
      assert.equal(loaded.status, 'fresh');
      assert.deepEqual(loaded.finished, []);
      assert.equal(loaded.session, undefined);
      assert.deepEqual(loaded.problems, []);
    } finally {
      d.close();
    }
  });

  test(`${kind}: everything set comes back after closing and reopening the app`, async () => {
    const d = device(kind);
    try {
      await saveAll(new PhoneMemory(d.open()));
      const loaded = await new PhoneMemory(d.open()).load();
      assert.equal(loaded.status, 'loaded');
      assert.equal(loaded.version, REMEMBER_VERSION);
      assert.deepEqual(loaded.problems, []);
      assert.deepEqual(loaded.session, sample.session);
      assert.deepEqual(loaded.today, sample.today);
      assert.deepEqual(loaded.workoutScreen, sample.workoutScreen);
      assert.deepEqual(loaded.settings, sample.settings);
      assert.deepEqual(loaded.stats, sample.stats);
      assert.deepEqual(loaded.savedWorkouts, sample.savedWorkouts);
      // Newest first, each with the unit its weights were typed in.
      assert.deepEqual(loaded.finished, [{ ...benchToday, unit: 'lb' }, { ...benchLastWeek, unit: 'lb' }]);
    } finally {
      d.close();
    }
  });

  test(`${kind}: every set keeps its weight, reps, check mark and half-set mark, decimals included`, async () => {
    const d = device(kind);
    try {
      const sets = { a: [set(0, 15, true), set(102.5, 7.5, false), set(999.9, 1, true, true)], b: [] as PlannedSet[] };
      const first = new PhoneMemory(d.open());
      first.saveSlice('today', { ...sample.today, sets });
      await first.idle();
      const loaded = await new PhoneMemory(d.open()).load();
      assert.deepEqual(loaded.today?.sets, sets);
    } finally {
      d.close();
    }
  });

  test(`${kind}: a later save replaces the earlier one, and the newest is what comes back`, async () => {
    const d = device(kind);
    try {
      const memory = new PhoneMemory(d.open());
      await saveAll(memory);
      memory.saveSlice('session', { ...sample.session, pickedExercises: ['pull-up'], workoutInProgress: false, workoutDay: '' });
      memory.saveSlice('today', { ...sample.today, sets: {}, startedAt: 0, units: 'lb' });
      await memory.idle();
      const loaded = await new PhoneMemory(d.open()).load();
      assert.deepEqual(loaded.session?.pickedExercises, ['pull-up']);
      assert.equal(loaded.session?.workoutInProgress, false);
      assert.deepEqual(loaded.today?.sets, {});
      assert.equal(loaded.today?.units, 'lb');
    } finally {
      d.close();
    }
  });

  test(`${kind}: finished workouts are saved one row each; reopening one (Undo, Back to the workout) takes its row away`, async () => {
    const d = device(kind);
    try {
      const store = d.open();
      const memory = new PhoneMemory(store);
      memory.saveFinished([benchLastWeek], () => 'lb');
      memory.saveFinished([benchToday, benchLastWeek], () => 'kg');
      await memory.idle();
      const rows = await store.listRows(FINISHED_TABLE);
      assert.equal(rows.length, 2);
      // The unit is the one the workout was first saved with; an unchanged workout is not written again.
      assert.equal(rows.find((row) => row.id === String(benchLastWeek.finishedAt))?.unit, 'lb');
      assert.equal(rows.find((row) => row.id === String(benchToday.finishedAt))?.unit, 'kg');
      assert.equal(memory.status().writes, 2);

      memory.saveFinished([benchLastWeek], () => 'lb');
      await memory.idle();
      assert.equal(memory.status().writes, 3);
      const loaded = await new PhoneMemory(d.open()).load();
      assert.deepEqual(loaded.finished, [{ ...benchLastWeek, unit: 'lb' }]);
    } finally {
      d.close();
    }
  });

  test(`${kind}: forget removes what was saved, and saving still works afterwards`, async () => {
    const d = device(kind);
    try {
      const store = d.open();
      // Rows that are not the phone memory's (the sync engine's own) must be left alone.
      await store.putRow('set_logs', { id: 'keep-me', weight: 1 });
      const memory = new PhoneMemory(store);
      await saveAll(memory);
      await memory.forget();
      const empty = await new PhoneMemory(d.open()).load();
      assert.equal(empty.status, 'fresh');
      assert.deepEqual(empty.finished, []);
      assert.deepEqual(await d.open().getRow('set_logs', 'keep-me'), { id: 'keep-me', weight: 1 });
      const again = new PhoneMemory(d.open());
      await saveAll(again, [benchToday]);
      assert.equal((await new PhoneMemory(d.open()).load()).finished.length, 1);
    } finally {
      d.close();
    }
  });
}

// Erase everything on this phone (Settings, Ryan 2026-12-12).
for (const kind of KINDS) {
  test(`${kind}: erase everything removes every saved thing, and saving works again straight after`, async () => {
    const d = device(kind);
    try {
      const memory = new PhoneMemory(d.open());
      await memory.load();
      await saveAll(memory);
      assert.equal(await memory.erase(), true);
      // The same run keeps saving (one connection, as in the app): a pick made after erasing is kept.
      memory.saveSlice('session', { ...sample.session, pickedExercises: ['push-up'] });
      await memory.idle();
      const store = d.open();
      assert.deepEqual((await store.listRows(STATE_TABLE)).map((row) => row.id), ['session']);
      assert.deepEqual(await store.listRows(FINISHED_TABLE), []);
      assert.equal(await store.getMeta(VERSION_KEY), String(REMEMBER_VERSION));
      const next = await new PhoneMemory(d.open()).load();
      assert.equal(next.status, 'loaded');
      assert.deepEqual(next.session?.pickedExercises, ['push-up']);
      assert.deepEqual([next.today, next.settings, next.stats, next.savedWorkouts, next.finished], [undefined, undefined, undefined, undefined, []]);
      // Erasing with nothing saved after it leaves a fresh start.
      const again = new PhoneMemory(d.open());
      await again.load();
      assert.equal(await again.erase(), true);
      const empty = await new PhoneMemory(d.open()).load();
      assert.equal(empty.status, 'fresh');
      assert.deepEqual(empty.finished, []);
    } finally {
      d.close();
    }
  });

  test(`${kind}: erase everything also removes data a newer app wrote (the person asked), then saves normally`, async () => {
    const d = device(kind);
    try {
      await saveAll(new PhoneMemory(d.open(), { version: 5 }));
      const older = new PhoneMemory(d.open());
      assert.equal((await older.load()).status, 'newer');
      assert.equal(await older.erase(), true);
      assert.equal(older.status().readOnly, false);
      older.saveSlice('settings', sample.settings);
      await older.idle();
      const loaded = await new PhoneMemory(d.open()).load();
      assert.equal(loaded.status, 'loaded');
      assert.equal(loaded.version, REMEMBER_VERSION);
      assert.deepEqual(loaded.settings, sample.settings);
      assert.deepEqual([loaded.session, loaded.finished], [undefined, []]);
    } finally {
      d.close();
    }
  });
}

test('the finished workout is written before the cleared workout in progress (Finish can never lose the workout)', async () => {
  const order: string[] = [];
  const inner = new MemoryStore();
  const store: LocalStore = {
    getRow: (table, id) => inner.getRow(table, id),
    putRow: async (table, row) => {
      order.push(`${table}/${row.id}`);
      await inner.putRow(table, row);
    },
    deleteRow: (table, id) => inner.deleteRow(table, id),
    listRows: (table) => inner.listRows(table),
    outboxAll: () => inner.outboxAll(),
    outboxPut: (change) => inner.outboxPut(change),
    outboxDelete: (id) => inner.outboxDelete(id),
    getMeta: (key) => inner.getMeta(key),
    setMeta: (key, value) => inner.setMeta(key, value),
    clear: () => inner.clear(),
  };
  const memory = new PhoneMemory(store);
  memory.saveFinished([benchToday], () => 'lb');
  memory.saveSlice('today', { ...sample.today, sets: {}, startedAt: 0 });
  memory.saveSlice('session', { ...sample.session, workoutInProgress: false });
  await memory.idle();
  assert.deepEqual(order, [`${FINISHED_TABLE}/${benchToday.finishedAt}`, `${STATE_TABLE}/today`, `${STATE_TABLE}/session`]);
});

// ---- broken data never stops the app -------------------------------------------------------------------------------

test('web: saved text that is not JSON starts fresh and keeps going', async () => {
  const d = device('web');
  await saveAll(new PhoneMemory(d.open()));
  for (const bad of ['{"session":{"id":"session","body":{"pickedExercises":["a"', 'not json at all', '', '[]', '"text"', '12', 'null', '{"today":7,"session":"x"}']) {
    d.storage!.items.set(`gymbro.sync.rows.${STATE_TABLE}`, bad);
    d.storage!.items.set(`gymbro.sync.rows.${FINISHED_TABLE}`, bad);
    d.storage!.items.set('gymbro.sync.meta', bad);
    const memory = new PhoneMemory(d.open());
    const loaded = await memory.load();
    assert.equal(loaded.status, 'fresh', `status for ${JSON.stringify(bad)}`);
    assert.deepEqual(loaded.finished, []);
    assert.equal(loaded.session, undefined);
    // Keeps going: a save after the bad read works and comes back.
    await saveAll(memory);
    assert.equal(memory.status().errors, 0);
    const again = await new PhoneMemory(d.open()).load();
    assert.equal(again.status, 'loaded');
    assert.deepEqual(again.session, sample.session);
    assert.equal(again.finished.length, 2);
  }
});

test('web: only the broken table is lost; the other one is still read', async () => {
  const d = device('web');
  await saveAll(new PhoneMemory(d.open()));
  d.storage!.items.set(`gymbro.sync.rows.${STATE_TABLE}`, '{{{{');
  const loaded = await new PhoneMemory(d.open()).load();
  assert.equal(loaded.status, 'loaded');
  assert.equal(loaded.session, undefined);
  assert.equal(loaded.today, undefined);
  assert.equal(loaded.finished.length, 2);
});

test('phone: a row whose text is not JSON is skipped; every other row is still read', async () => {
  const d = device('phone');
  try {
    await saveAll(new PhoneMemory(d.open()));
    const db = new DatabaseSync(d.file);
    db.prepare('UPDATE rows SET body = ? WHERE tbl = ? AND id = ?').run('{"id":"today","body":{"sets":{"a":[{"wei', STATE_TABLE, 'today');
    db.prepare('UPDATE rows SET body = ? WHERE tbl = ? AND id = ?').run('garbage', FINISHED_TABLE, String(benchToday.finishedAt));
    db.prepare('INSERT INTO rows (tbl, id, body) VALUES (?, ?, ?)').run(FINISHED_TABLE, 'junk', '"just text"');
    db.close();
    const memory = new PhoneMemory(d.open());
    const loaded = await memory.load();
    assert.equal(loaded.status, 'loaded');
    assert.equal(loaded.today, undefined);
    assert.deepEqual(loaded.session, sample.session);
    assert.deepEqual(loaded.finished, [{ ...benchLastWeek, unit: 'lb' }]);
    // Keeps going: the broken record is simply written again by the next change.
    memory.saveSlice('today', sample.today);
    await memory.idle();
    assert.deepEqual((await new PhoneMemory(d.open()).load()).today, sample.today);
  } finally {
    d.close();
  }
});

test('phone: a database that cannot be opened does not stop the app', async () => {
  const store = new SqliteStore(async () => {
    throw new Error('file is not a database');
  });
  const memory = new PhoneMemory(store);
  const loaded = await memory.load();
  assert.equal(loaded.status, 'failed');
  assert.equal(loaded.problems.length, 1);
  // Saving is tried, fails quietly and is counted.
  await saveAll(memory);
  assert.ok(memory.status().errors > 0);
  assert.match(memory.status().lastError, /not a database/);
});

test('values of the wrong kind are dropped one by one, never the whole record', async () => {
  const store = new MemoryStore();
  await store.setMeta(VERSION_KEY, '1');
  await store.putRow(STATE_TABLE, {
    id: 'today',
    v: 1,
    body: {
      name: 42,
      sets: {
        good: [{ weight: 100, reps: 8, done: true }],
        mixed: [{ weight: '100', reps: 8 }, { weight: 50, reps: null }, { weight: -5, reps: 5 }, null, 'x', { weight: 60, reps: 6, done: 'yes', half: 'no' }],
        notAList: 'abc',
      },
      startedAt: 'yesterday',
      standardSets: 0,
      standardReps: 12,
      standardRepsPerSet: [10, 'eight'],
      useLastTime: 'true',
      units: 'stone',
    },
  });
  await store.putRow(STATE_TABLE, { id: 'session', v: 1, body: { pickedExercises: ['a', 7, '', 'a', 'b'], starredExercises: 'pull-up', workoutInProgress: 'yes', workoutDay: 'tomorrow', plannedDays: { '2026-12-13': ['Legs', 3], soon: ['Arms'] } } });
  await store.putRow(STATE_TABLE, { id: 'settings', v: 1, body: { goal: 5 } });
  await store.putRow(STATE_TABLE, { id: 'stats', v: 1, body: 'not an object' });
  await store.putRow(FINISHED_TABLE, { id: '1', v: 1, unit: 'stone', workout: { ...benchToday, groups: 'Chest' } });
  await store.putRow(FINISHED_TABLE, { id: '2', v: 1, unit: 'kg', workout: { name: 'no time', exercises: [] } });
  await store.putRow(FINISHED_TABLE, { id: '3', v: 1, workout: null });

  const loaded = await new PhoneMemory(store).load();
  assert.equal(loaded.status, 'loaded');
  assert.deepEqual(loaded.today, {
    sets: { good: [set(100, 8, true)], mixed: [set(60, 6, false)] },
    standardReps: 12,
  });
  assert.deepEqual(loaded.session?.pickedExercises, ['a', 'b']);
  assert.deepEqual(loaded.session?.starredExercises, []);
  assert.equal(loaded.session?.workoutInProgress, false);
  assert.equal(loaded.session?.workoutDay, '');
  assert.deepEqual(loaded.session?.plannedDays, { '2026-12-13': ['Legs'] });
  assert.equal(loaded.settings, undefined);
  assert.equal(loaded.stats, undefined);
  // The one readable workout is kept (its bad groups emptied, its bad unit left out); the other two are left out.
  assert.deepEqual(loaded.finished, [{ ...benchToday, groups: [] }]);
  assert.equal(loaded.problems.length, 3);
});

test('readSet, readToday and readFinished take anything without throwing', () => {
  for (const junk of [undefined, null, 0, 1.5, NaN, '', 'x', [], [1, 2], {}, { weight: Infinity, reps: 1 }, () => 1]) {
    assert.equal(readSet(junk), null);
    assert.equal(readFinished(junk), null);
    const today = readToday(junk);
    assert.ok(today === undefined || Object.keys(today).length === 0);
  }
});

test('fields this version does not know are kept (a newer screen can add to a set or a workout)', async () => {
  const store = new MemoryStore();
  const memory = new PhoneMemory(store);
  const sets = { a: [{ weight: 100, reps: 8, done: true, doneAt: 1765500000000, warmUp: true }] };
  const finished = { ...benchToday, minutesOverride: 40, exercises: [{ id: 'a', name: 'A', sets: sets.a, supersetGroup: 1 }] } as unknown as FinishedWorkout;
  memory.saveSlice('today', { sets });
  memory.saveFinished([finished], () => 'lb');
  await memory.idle();
  const loaded = await new PhoneMemory(store).load();
  assert.deepEqual(loaded.today?.sets, sets);
  assert.deepEqual(loaded.finished, [{ ...finished, unit: 'lb' }]);
});

test('a write that fails (storage full) is counted, the app carries on, and the next save works', async () => {
  const d = device('web');
  const memory = new PhoneMemory(d.open());
  await saveAll(memory);
  d.storage!.failNext = 1;
  memory.saveSlice('session', { ...sample.session, pickedExercises: ['lost'] });
  await memory.idle();
  assert.equal(memory.status().errors, 1);
  assert.match(memory.status().lastError, /Quota/);
  memory.saveSlice('session', { ...sample.session, pickedExercises: ['kept'] });
  await memory.idle();
  assert.equal(memory.status().errors, 1);
  assert.deepEqual((await new PhoneMemory(d.open()).load()).session?.pickedExercises, ['kept']);
});

// ---- data versions --------------------------------------------------------------------------------------------------

for (const kind of KINDS) {
  test(`${kind}: the version is saved with the data`, async () => {
    const d = device(kind);
    try {
      const store = d.open();
      await saveAll(new PhoneMemory(store));
      assert.equal(await store.getMeta(VERSION_KEY), String(REMEMBER_VERSION));
      assert.equal((await store.getRow(STATE_TABLE, 'session'))?.v, REMEMBER_VERSION);
    } finally {
      d.close();
    }
  });

  test(`${kind}: older data is converted by the version steps, not wiped`, async () => {
    const d = device(kind);
    try {
      // Written by version 1 ...
      await saveAll(new PhoneMemory(d.open()));
      // ... and read by a made-up version 3, whose steps rename a field and stamp every finished workout.
      const steps = {
        1: (data: Stored): Stored => {
          const session = data.state.session as Record<string, unknown>;
          const { pickedExercises, ...rest } = session;
          return { ...data, state: { ...data.state, session: { ...rest, picked: pickedExercises } } };
        },
        2: (data: Stored): Stored => {
          const session = data.state.session as Record<string, unknown>;
          const { picked, ...rest } = session;
          return {
            ...data,
            state: { ...data.state, session: { ...rest, pickedExercises: [...(picked as string[]), 'added-by-step-2'] } },
            finished: data.finished.map((row) => ({ ...(row as Row), workout: { ...((row as Row).workout as object), name: 'converted' } })),
          };
        },
      };
      const newer = new PhoneMemory(d.open(), { version: 3, migrations: steps });
      const loaded = await newer.load();
      assert.equal(loaded.status, 'loaded');
      assert.equal(loaded.version, 3);
      assert.deepEqual(loaded.session?.pickedExercises, [...sample.session.pickedExercises, 'added-by-step-2']);
      assert.deepEqual(loaded.finished.map((item) => item.name), ['converted', 'converted']);
      assert.deepEqual(loaded.today, sample.today);
      // The converted data is on the device now, with the new version: a second open converts nothing.
      const store = d.open();
      assert.equal(await store.getMeta(VERSION_KEY), '3');
      const second = await new PhoneMemory(store, { version: 3, migrations: {} }).load();
      assert.equal(second.status, 'loaded');
      assert.deepEqual(second.session?.pickedExercises, loaded.session?.pickedExercises);
    } finally {
      d.close();
    }
  });

  test(`${kind}: data saved by a newer app is not read and never written over`, async () => {
    const d = device(kind);
    try {
      await saveAll(new PhoneMemory(d.open(), { version: 5 }));
      const before = await d.open().listRows(STATE_TABLE);
      const older = new PhoneMemory(d.open());
      const loaded = await older.load();
      assert.equal(loaded.status, 'newer');
      assert.equal(loaded.version, 5);
      assert.equal(loaded.session, undefined);
      assert.deepEqual(loaded.finished, []);
      // This run saves nothing, so the newer data is still there for the newer app.
      older.saveSlice('session', { ...sample.session, pickedExercises: ['overwritten'] });
      older.saveFinished([], () => 'lb');
      await older.forget();
      assert.equal(older.status().readOnly, true);
      const store = d.open();
      assert.deepEqual(await store.listRows(STATE_TABLE), before);
      assert.equal((await store.listRows(FINISHED_TABLE)).length, 2);
      assert.equal(await store.getMeta(VERSION_KEY), '5');
    } finally {
      d.close();
    }
  });

  test(`${kind}: older data with a missing version step is left as it is`, async () => {
    const d = device(kind);
    try {
      await saveAll(new PhoneMemory(d.open()));
      const memory = new PhoneMemory(d.open(), { version: 2, migrations: {} });
      const loaded = await memory.load();
      assert.equal(loaded.status, 'stuck');
      memory.saveSlice('session', { ...sample.session, pickedExercises: ['overwritten'] });
      await memory.idle();
      const again = await new PhoneMemory(d.open()).load();
      assert.deepEqual(again.session, sample.session);
      assert.equal(again.finished.length, 2);
    } finally {
      d.close();
    }
  });
}

test('migrate: runs each step once in order, and gives null when a step is missing or throws', () => {
  const data: Stored = { version: 1, state: { n: 1 }, finished: [] };
  const add = (by: number) => (d: Stored): Stored => ({ ...d, state: { n: (d.state.n as number) + by } });
  assert.deepEqual(migrate(data, {}, 1), data);
  assert.deepEqual(migrate(data, { 1: add(10), 2: add(100) }, 3), { version: 3, state: { n: 111 }, finished: [] });
  assert.equal(migrate(data, { 2: add(100) }, 3), null);
  assert.equal(
    migrate(
      data,
      {
        1: () => {
          throw new Error('bad step');
        },
      },
      2
    ),
    null
  );
});

test('with the version value missing, the rows themselves say which version wrote them', async () => {
  const store = new MemoryStore();
  await saveAll(new PhoneMemory(store, { version: 4 }));
  await store.setMeta(VERSION_KEY, 'broken');
  assert.equal((await new PhoneMemory(store).load()).status, 'newer');
  assert.equal((await new PhoneMemory(store, { version: 4 }).load()).status, 'loaded');
});

// ---- last time, from the phone's own workouts ----------------------------------------------------------------------

test('last time is the newest workout with that exercise: checked sets only, the heaviest set, every set in order', () => {
  const today = localDay(NOON);
  const lines = phoneHistory([benchLastWeek, benchToday], () => 'lb', today);
  const bench = lines.find((line) => line.id === 'barbell-bench-press');
  assert.deepEqual(bench, {
    id: 'barbell-bench-press',
    name: 'Barbell Bench Press',
    daysAgo: 0,
    onPhone: true,
    sets: 3,
    reps: 4,
    kg: 93,
    weight: 205,
    unit: 'lb',
    perSet: [
      { weight: 185, unit: 'lb', reps: 8 },
      { weight: 195, unit: 'lb', reps: 6 },
      { weight: 205, unit: 'lb', reps: 4 },
    ],
  });
  // Bodyweight, and an exercise only in the older workout with a half set (2.5 sets).
  const pushUp = lines.find((line) => line.id === 'push-up');
  assert.deepEqual([pushUp?.sets, pushUp?.reps, pushUp?.kg, pushUp?.daysAgo], [2, 20, 0, 0]);
  const pullUp = lines.find((line) => line.id === 'pull-up');
  assert.deepEqual([pullUp?.sets, pullUp?.daysAgo], [2.5, 7]);
  assert.deepEqual(pullUp?.perSet[2], { weight: 0, unit: 'lb', reps: 5, half: true });
  // One line per exercise, most recent first.
  assert.deepEqual(lines.map((line) => line.id), ['barbell-bench-press', 'push-up', 'pull-up']);
});

test('last time: an exercise with no checked set in a workout falls back to the workout before it', () => {
  const nothingChecked = workout(NOON, [{ id: 'barbell-bench-press', name: 'Barbell Bench Press', sets: [set(300, 1), set(300, 1)] }]);
  const lines = phoneHistory([nothingChecked, benchLastWeek], () => 'lb', localDay(NOON));
  const bench = lines.find((line) => line.id === 'barbell-bench-press');
  assert.deepEqual([bench?.weight, bench?.reps, bench?.sets, bench?.daysAgo], [175, 8, 2, 7]);
  assert.deepEqual(phoneHistory([nothingChecked], () => 'lb', localDay(NOON)), []);
  assert.deepEqual(phoneHistory([], () => 'lb', localDay(NOON)), []);
});

test('Ryan, 2026-12-12: only checked-off sets count as last time\'s numbers; typed but unchecked sets never do', () => {
  // Typed heavier and longer than what was done, but never checked off: only the two checked sets count.
  const mixed = workout(NOON, [
    { id: 'barbell-bench-press', name: 'Barbell Bench Press', sets: [set(185, 8, true), set(250, 12), set(190, 6, true), set(300, 1)] },
    // Typed for every set, nothing checked off: no last time from this workout at all.
    { id: 'push-up', name: 'Push-up', sets: [set(25, 30), set(25, 30)] },
  ]);
  const lines = phoneHistory([mixed], () => 'lb', localDay(NOON));
  const bench = lines.find((line) => line.id === 'barbell-bench-press');
  assert.deepEqual([bench?.sets, bench?.weight, bench?.reps], [2, 190, 6]);
  assert.deepEqual(bench?.perSet, [
    { weight: 185, unit: 'lb', reps: 8 },
    { weight: 190, unit: 'lb', reps: 6 },
  ]);
  assert.equal(lines.some((line) => line.id === 'push-up'), false);
  // A checked half set counts; an unchecked one after it does not.
  const half = workout(NOON, [{ id: 'pull-up', name: 'Pull-up', sets: [set(0, 8, true), set(0, 4, true, true), set(0, 4, false, true)] }]);
  const pullUp = phoneHistory([half], () => 'lb', localDay(NOON)).find((line) => line.id === 'pull-up');
  assert.equal(pullUp?.sets, 1.5);
});

test('last time keeps the unit the workout was typed in', () => {
  const lines = phoneHistory([benchToday, benchLastWeek], (item) => (item === benchToday ? 'kg' : 'lb'), localDay(NOON));
  const bench = lines.find((line) => line.id === 'barbell-bench-press');
  assert.deepEqual([bench?.weight, bench?.unit, bench?.kg], [205, 'kg', 205]);
  const pullUp = lines.find((line) => line.id === 'pull-up');
  assert.equal(pullUp?.unit, 'lb');
});

test('the history the screens read: the phone\'s own lines first, examples only for exercises not done on this phone', () => {
  const examples: HistoryEntry[] = [
    { id: 'barbell-bench-press', name: 'Barbell Bench Press', daysAgo: 1, sets: 4, reps: 8, kg: 70 },
    { id: 'barbell-deadlift', name: 'Barbell Deadlift', daysAgo: 3, sets: 3, reps: 5, kg: 110 },
  ];
  const phone = phoneHistory([benchToday, benchLastWeek], () => 'lb', localDay(NOON));
  const merged = mergeHistory(phone, examples);
  assert.deepEqual(merged.map((line) => `${line.id}:${line.daysAgo}`), ['barbell-bench-press:0', 'push-up:0', 'barbell-deadlift:3', 'pull-up:7']);
  assert.equal(merged.filter((line) => line.id === 'barbell-bench-press').length, 1);
  // Merging again after another workout never doubles the phone's lines.
  const again = mergeHistory(phone, merged);
  assert.deepEqual(again.map((line) => line.id), merged.map((line) => line.id));
  assert.deepEqual(mergeHistory([], examples), examples);
});

test('Home\'s Recent workouts and Favorites lines use the person\'s own unit (Ryan, 2026-12-12 bug: "at 93 kg" for 205 lb)', () => {
  const bench = phoneHistory([benchToday], () => 'lb', localDay(NOON)).find((line) => line.id === 'barbell-bench-press');
  assert.ok(bench);
  assert.equal(setsText(bench, 'lb'), '3 sets of 4 at 205 lb');
  assert.equal(setsText(bench, 'kg'), '3 sets of 4 at 92.5 kg');
  // Typed in kg, shown in kg exactly as typed.
  const kgLine = phoneHistory([benchToday], () => 'kg', localDay(NOON)).find((line) => line.id === 'barbell-bench-press');
  assert.ok(kgLine);
  assert.equal(setsText(kgLine, 'kg'), '3 sets of 4 at 205 kg');
  // The examples (kilograms only) in either unit, and bodyweight with no unit.
  const example: HistoryEntry = { id: 'barbell-bench-press', name: 'Barbell Bench Press', daysAgo: 1, sets: 4, reps: 8, kg: 70 };
  assert.equal(setsText(example, 'lb'), '4 sets of 8 at 155 lb');
  assert.equal(setsText(example, 'kg'), '4 sets of 8 at 70 kg');
  assert.equal(setsText({ ...example, kg: 0, sets: 3, reps: 15 }, 'lb'), '3 sets of 15, bodyweight');
  assert.equal(favoriteLine([bench], 'barbell-bench-press', 'lb'), 'Today: 3 sets of 4 at 205 lb');
  assert.equal(favoriteLine([example], 'barbell-bench-press', 'kg'), 'Yesterday: 4 sets of 8 at 70 kg');
});

test('Home\'s Last session card comes from the phone\'s own workouts: checked sets only, compared with the previous real session', () => {
  const today = localDay(NOON);
  const lb = () => 'lb' as const;
  // The validator's steps: 135 x 10 and 145 x 8 checked, one set typed but not checked.
  const first = workout(NOON, [{ id: 'barbell-bench-press', name: 'Barbell Bench Press', sets: [set(135, 10, true), set(145, 8, true), set(300, 5)] }]);
  assert.deepEqual(phoneLastSession([first], lb, 'lb', today), { daysAgo: 0, sets: 2, moved: 2510, change: null });
  // A session from two days before at 4,960 lb: this one is 2,450 lb less.
  const earlier = workout(NOON - 2 * DAY_MS, [{ id: 'barbell-bench-press', name: 'Barbell Bench Press', sets: [set(155, 8, true), set(155, 8, true), set(155, 8, true), set(155, 8, true)] }]);
  assert.deepEqual(phoneLastSession([first, earlier], lb, 'lb', today), { daysAgo: 0, sets: 2, moved: 2510, change: -2450 });
  // Two workouts on the same day are one session; a workout with nothing checked is not a session.
  const sameDay = workout(NOON - 60_000, [{ id: 'push-up', name: 'Push-up', sets: [set(0, 20, true), set(25, 10, true, true)] }]);
  const empty = workout(NOON - DAY_MS, [{ id: 'pull-up', name: 'Pull-up', sets: [set(0, 8)] }]);
  assert.deepEqual(phoneLastSession([first, sameDay, empty, earlier], lb, 'lb', today), { daysAgo: 0, sets: 3.5, moved: 2760, change: -2200 });
  // Last session from yesterday shows as 1 day ago.
  assert.equal(phoneLastSession([earlier], lb, 'lb', localDay(NOON + DAY_MS))?.daysAgo, 3);
  // Each workout in the unit it was typed in, shown in the person's unit.
  const inKg = workout(NOON, [{ id: 'barbell-bench-press', name: 'Barbell Bench Press', sets: [set(100, 5, true)] }]);
  assert.deepEqual(phoneLastSession([inKg], () => 'kg', 'kg', today), { daysAgo: 0, sets: 1, moved: 500, change: null });
  assert.equal(phoneLastSession([inKg], () => 'kg', 'lb', today)?.moved, 1102.3);
  // No finished workout (or nothing checked): null, so the card keeps the examples.
  assert.equal(phoneLastSession([], lb, 'lb', today), null);
  assert.equal(phoneLastSession([empty], lb, 'lb', today), null);
});

// ---- coming back to a workout (GYM-258) -----------------------------------------------------------------------------

const reopen = (change: Partial<Parameters<typeof reopenPlan>[0]>) =>
  reopenPlan({ workoutInProgress: true, unfinishedEarlier: false, workoutDay: '2026-12-12', startedAt: NOON, finishedStarts: [], today: '2026-12-12', dayOf: localDay, ...change });

test('reopening the same day goes straight back to the workout in progress', () => {
  assert.deepEqual(reopen({}), { workoutInProgress: true, unfinishedEarlier: false, clearWorkout: false, returnToWorkout: true });
  // Started from Home, which records no start time: the saved day says it is today's.
  assert.deepEqual(reopen({ startedAt: 0 }), { workoutInProgress: true, unfinishedEarlier: false, clearWorkout: false, returnToWorkout: true });
});

test('reopening on a later day shows the Unfinished workout card instead (Resume workout, Finish it now)', () => {
  const next = { workoutInProgress: false, unfinishedEarlier: true, clearWorkout: false, returnToWorkout: false };
  assert.deepEqual(reopen({ today: '2026-12-13' }), next);
  assert.deepEqual(reopen({ today: '2027-01-01' }), next);
  // No saved day: the start time decides.
  assert.deepEqual(reopen({ workoutDay: '', today: '2026-12-13' }), next);
  // Still unfinished when the app is closed and opened again without answering.
  assert.deepEqual(reopen({ workoutInProgress: false, unfinishedEarlier: true, today: '2026-12-14' }), next);
  // Resumed today (the day is set again on Resume): back in progress, even though it started yesterday.
  assert.equal(reopen({ startedAt: NOON - DAY_MS, workoutDay: '2026-12-12' }).returnToWorkout, true);
});

test('no workout in progress: nothing to go back to', () => {
  assert.deepEqual(reopen({ workoutInProgress: false }), { workoutInProgress: false, unfinishedEarlier: false, clearWorkout: false, returnToWorkout: false });
});

test('a workout that is already in the finished list is not in progress any more (closed halfway through Finish)', () => {
  assert.deepEqual(reopen({ finishedStarts: [NOON - 5, NOON, undefined] }), { workoutInProgress: false, unfinishedEarlier: false, clearWorkout: true, returnToWorkout: false });
  // A different start time is a different workout.
  assert.equal(reopen({ finishedStarts: [NOON - 5, undefined] }).clearWorkout, false);
  // With no start time there is nothing to compare.
  assert.equal(reopen({ startedAt: 0, finishedStarts: [undefined] }).clearWorkout, false);
});

// ---- a new day (Ryan, 2026-12-12: "Clear picks each new day") ------------------------------------------------------

test('a new day: yesterday\'s picks clear, today\'s stay', () => {
  assert.equal(picksExpired({ picksDay: '2026-12-11', today: '2026-12-12', workoutOpen: false }), true);
  assert.equal(picksExpired({ picksDay: '2026-11-30', today: '2027-01-02', workoutOpen: false }), true);
  assert.equal(picksExpired({ picksDay: '2026-12-12', today: '2026-12-12', workoutOpen: false }), false);
  // The phone's clock moved back (travel, a manual change): picks from "tomorrow" are not cleared.
  assert.equal(picksExpired({ picksDay: '2026-12-13', today: '2026-12-12', workoutOpen: false }), false);
  // Saved before this rule (no day): counts as an earlier day.
  assert.equal(picksExpired({ picksDay: '', today: '2026-12-12', workoutOpen: false }), true);
});

test('a new day: the picks of a workout still open (in progress, or the Unfinished workout card) are never wiped', () => {
  assert.equal(picksExpired({ picksDay: '2026-12-11', today: '2026-12-12', workoutOpen: true }), false);
  assert.equal(picksExpired({ picksDay: '', today: '2026-12-12', workoutOpen: true }), false);
});

test('a new day: the picks day is saved with the session and read back; a broken one reads as unknown', () => {
  assert.equal(readSession({ picksDay: '2026-12-12' })?.picksDay, '2026-12-12');
  for (const bad of [undefined, 20261212, '12/12/2026', '2026-12-12T08:00', null]) assert.equal(readSession({ picksDay: bad })?.picksDay, '');
});
