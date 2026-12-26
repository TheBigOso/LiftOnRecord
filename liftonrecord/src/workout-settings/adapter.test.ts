/// <reference types="node" />
/**
 * Node unit test for the Workout settings server adapter (server wave 2, stream s8), against a fake Supabase client
 * and a fake sync engine that records what goes into the outbox. Run with scripts/check-stats-server.py.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { SyncEngine } from '../sync/engine';

import { goalFromDb, goalToDb, loadSettings, readSettingsRow, saveSettings, styleFromDb, styleToDb, type SettingsClient } from './adapter';
import { goals, styles } from './options';

type Answer = { data: unknown; error: { message?: string; code?: string } | null; status?: number };

const USER = '11111111-1111-4111-8111-111111111111';

class FakeClient implements SettingsClient {
  calls: { fn: string; args?: Record<string, unknown> }[] = [];
  answer: Answer | 'throw' = { data: null, error: null, status: 200 };
  row: Answer = { data: null, error: null, status: 200 };
  filters: string[] = [];

  rpc(fn: string, args?: Record<string, unknown>) {
    this.calls.push({ fn, args });
    return this.answer === 'throw' ? Promise.reject(new TypeError('Failed to fetch')) : Promise.resolve(this.answer);
  }
  from(table: string) {
    const filters = this.filters;
    const row = this.row;
    return {
      select: (columns: string) => ({
        eq: (column: string, value: string) => {
          filters.push(`${table} ${columns} ${column}=${value}`);
          return { maybeSingle: () => Promise.resolve(row) };
        },
      }),
    };
  }
}

function fakeEngine() {
  const writes: { table: string; row: Record<string, unknown> }[] = [];
  const engine = {
    write: async (table: string, row: Record<string, unknown>) => {
      writes.push({ table, row });
      return { ...row, id: String(row.id) };
    },
  } as unknown as SyncEngine;
  return { engine, writes };
}

const choice = { goal: 'one-rep-max' as const, style: 'reverse-pyramid' as const, styleChanged: true, standard: { sets: 5, reps: 2 } };

test('every goal and style of the screen has a server key, both ways', () => {
  for (const goal of goals) assert.equal(goalFromDb(goalToDb(goal.key, () => assert.fail(`${goal.key} is unmapped`))), goal.key);
  for (const style of styles) {
    const db = styleToDb(style.key);
    assert.ok(db, style.key);
    assert.equal(styleFromDb(db), style.key);
  }
  assert.equal(goalToDb('one-rep-max'), 'one_rep_max');
  assert.equal(styleToDb('five-by-five'), 'five_by_five');
});

test('a goal the server does not know is sent as muscle_size and logged', () => {
  const logged: string[] = [];
  assert.equal(goalToDb('fat-loss', (text) => logged.push(text)), 'muscle_size');
  assert.equal(logged.length, 1);
  assert.match(logged[0], /fat-loss/);
  assert.equal(goalFromDb('general'), null, 'an unknown server goal leaves the app goal alone');
});

test('Save with a signal calls save_workout_settings with the server keys and reads the row back', async () => {
  const client = new FakeClient();
  client.answer = { data: { user_id: USER, goal: 'one_rep_max', style: 'reverse_pyramid', standard_sets: 5, standard_reps: 2, units: 'lb', use_last_time: true, use_standard: false }, error: null, status: 200 };
  const { engine, writes } = fakeEngine();
  const result = await saveSettings(client, engine, 'workout_settings', USER, choice, true);
  assert.deepEqual(client.calls, [{ fn: 'save_workout_settings', args: { new_goal: 'one_rep_max', new_style: 'reverse_pyramid' } }]);
  assert.equal(result.status, 'saved');
  assert.deepEqual(result.status === 'saved' && result.settings, {
    goal: 'one-rep-max',
    style: 'reverse-pyramid',
    standardSets: 5,
    standardReps: 2,
    units: 'lb',
    useLastTime: true,
    useStandard: false,
  });
  assert.equal(writes.length, 0, 'nothing queued when the server saved it');
});

test('with no signal the choice goes into the outbox and the screen says not saved', async () => {
  const client = new FakeClient();
  const { engine, writes } = fakeEngine();
  const result = await saveSettings(client, engine, 'workout_settings', USER, choice, false);
  assert.deepEqual(result, { status: 'queued' });
  assert.equal(client.calls.length, 0, 'no call without a signal');
  assert.deepEqual(writes, [{ table: 'workout_settings', row: { id: USER, user_id: USER, goal: 'one_rep_max', style: 'reverse_pyramid', standard_sets: 5, standard_reps: 2 } }]);

  // The same style again: the standard is left alone, as the server does.
  const again = fakeEngine();
  await saveSettings(client, again.engine, 'workout_settings', USER, { ...choice, styleChanged: false }, false);
  assert.deepEqual(again.writes[0].row, { id: USER, user_id: USER, goal: 'one_rep_max', style: 'reverse_pyramid' });
});

test('a call that finds no connection or a busy server is queued too; a refusal is not', async () => {
  for (const answer of ['throw', { data: null, error: { message: 'Failed to fetch' }, status: 0 }, { data: null, error: { message: 'busy' }, status: 503 }] as const) {
    const client = new FakeClient();
    client.answer = answer as Answer | 'throw';
    const { engine, writes } = fakeEngine();
    assert.deepEqual(await saveSettings(client, engine, 'workout_settings', USER, choice, true), { status: 'queued' });
    assert.equal(writes.length, 1);
  }
  const client = new FakeClient();
  client.answer = { data: null, error: { message: 'new row violates check constraint' }, status: 400 };
  const { engine, writes } = fakeEngine();
  const result = await saveSettings(client, engine, 'workout_settings', USER, choice, true);
  assert.equal(result.status, 'refused');
  assert.equal(writes.length, 0, 'a refusal is never retried');
});

test('loading reads only the person own row, including the use flags', async () => {
  const client = new FakeClient();
  client.row = { data: { user_id: USER, goal: 'strength', style: 'five_by_five', standard_sets: 5, standard_reps: 5, units: 'kg', use_last_time: false, use_standard: true }, error: null, status: 200 };
  const loaded = await loadSettings(client, USER);
  assert.deepEqual(client.filters, [`workout_settings * user_id=${USER}`]);
  assert.deepEqual(loaded, { goal: 'strength', style: 'five-by-five', standardSets: 5, standardReps: 5, units: 'kg', useLastTime: false, useStandard: true });
  client.row = { data: null, error: null, status: 200 };
  assert.equal(await loadSettings(client, USER), null, 'no row yet');
  client.row = { data: null, error: { message: 'offline' }, status: 0 };
  assert.equal(await loadSettings(client, USER), null);
  // Before s1's 10000 the row has no use flags: they read as null and the app keeps its own.
  assert.equal(readSettingsRow({ goal: 'hiit', style: 'drop' })?.useLastTime, null);
});
