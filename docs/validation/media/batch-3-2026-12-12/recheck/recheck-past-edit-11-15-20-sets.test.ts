/// <reference types="node" />
/**
 * RE-CHECK scratch test (Validator / Rachel). Node unit test for past workouts on the sync engine (GYM-912): a workout logged for a missed day while offline is
 * sent once when the signal comes back, a lost answer and a resend keep one copy, an edit changes the same rows,
 * and remove and Undo mark the session. A fake server keeps rows by id, like PostgREST upserts on the primary key.
 * Run with scripts/check-past-workouts.py (10 times).
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { savePastWorkout, type PastWorkoutInput } from './domain-past';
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


function sets(n: number) { return Array.from({ length: n }, (_, i) => ({ weight: 60 + i, reps: 8 })); }
const del = (server: FakeServer) => [...server.table(TABLES.setLogs).values()].filter((r) => r.deleted_at).map((r) => r.set_number).join(',') || '-';
for (const n of [11, 15, 20]) {
  test(`recheck: edit of a ${n}-set past workout keeps every set`, async () => {
    const { server, engine, tick, now } = setup();
    const w: PastWorkoutInput = { key: 'k' + n, day: '2026-12-08', name: 'n', groups: ['Chest'], unit: 'lb', exercises: [{ id: 'barbell-bench-press', sets: sets(n) }] };
    await savePastWorkout(engine, 'user-1', w, now()); await drain(engine, tick);
    const first = server.live(TABLES.setLogs).length;
    // edit 1: change set 1's weight
    const e1 = { ...w, exercises: [{ id: 'barbell-bench-press', sets: sets(n).map((s, i) => (i === 0 ? { ...s, weight: 500 } : s)) }] };
    await savePastWorkout(engine, 'user-1', e1, now()); await drain(engine, tick);
    const afterE1 = server.live(TABLES.setLogs).length; const delE1 = del(server);
    // edit 2: change the LAST set's reps and save again (a second edit)
    const e2 = { ...e1, exercises: [{ id: 'barbell-bench-press', sets: e1.exercises[0].sets.map((s, i) => (i === n - 1 ? { ...s, reps: 3 } : s)) }] };
    await savePastWorkout(engine, 'user-1', e2, now()); await drain(engine, tick);
    const live = server.live(TABLES.setLogs);
    const nums = live.map((r) => Number(r.set_number)).sort((a, b) => a - b);
    const last = live.find((r) => Number(r.set_number) === n);
    const s1 = live.find((r) => Number(r.set_number) === 1);
    console.log(`RECHECK n=${n} first=${first} afterEdit1=${afterE1} deletedAfterEdit1=${delE1} afterEdit2=${live.length} deleted=${del(server)} set1.weight=${s1?.weight} set${n}.reps=${last?.reps} numbers=${nums.join(',')}`);
    assert.equal(first, n); assert.equal(afterE1, n); assert.equal(live.length, n);
    assert.deepEqual(nums, Array.from({ length: n }, (_, i) => i + 1));
    assert.equal(Number(s1?.weight), 500); assert.equal(Number(last?.reps), 3);
    assert.equal(del(server), '-');
  });
}
test('recheck: cutting a 20-set workout to 12 removes only sets 13 to 20', async () => {
  const { server, engine, tick, now } = setup();
  const w: PastWorkoutInput = { key: 'cut', day: '2026-12-08', name: 'n', groups: ['Chest'], unit: 'lb', exercises: [{ id: 'barbell-bench-press', sets: sets(20) }] };
  await savePastWorkout(engine, 'user-1', w, now()); await drain(engine, tick);
  await savePastWorkout(engine, 'user-1', { ...w, exercises: [{ id: 'barbell-bench-press', sets: sets(12) }] }, now()); await drain(engine, tick);
  console.log(`RECHECK cut 20->12 live=${server.live(TABLES.setLogs).length} deleted=${del(server)}`);
  assert.equal(server.live(TABLES.setLogs).length, 12);
  assert.equal(del(server), '13,14,15,16,17,18,19,20');
});
