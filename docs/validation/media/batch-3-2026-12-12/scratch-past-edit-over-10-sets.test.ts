/// <reference types="node" />
/**
 * Node unit test for past workouts on the sync engine (GYM-912): a workout logged for a missed day while offline is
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
for (const n of [10, 11, 15, 20]) {
  test(`scratch: ${n} sets saved once`, async () => {
    const { server, engine, tick, now } = setup();
    const w: PastWorkoutInput = { key: 'k' + n, day: '2026-12-08', name: 'n', groups: ['Chest'], unit: 'lb', exercises: [{ id: 'barbell-bench-press', sets: sets(n) }] };
    await savePastWorkout(engine, 'user-1', w, now());
    await drain(engine, tick);
    const live = server.live(TABLES.setLogs).length;
    const all = [...server.table(TABLES.setLogs).values()];
    console.log(`SCRATCH n=${n} live=${live} deleted=${all.filter((r) => r.deleted_at).map((r) => r.set_number).join(',') || '-'}`);
    assert.equal(live, n);
  });
}
// editing a saved 15-set workout (change one weight) must keep 15 sets
test('scratch: edit of a 15-set workout keeps 15', async () => {
  const { server, engine, tick, now } = setup();
  const w: PastWorkoutInput = { key: 'e', day: '2026-12-08', name: 'n', groups: ['Chest'], unit: 'lb', exercises: [{ id: 'barbell-bench-press', sets: sets(15) }] };
  await savePastWorkout(engine, 'user-1', w, now()); await drain(engine, tick);
  const edited = { ...w, exercises: [{ id: 'barbell-bench-press', sets: sets(15).map((s, i) => (i === 0 ? { ...s, weight: 500 } : s)) }] };
  await savePastWorkout(engine, 'user-1', edited, now()); await drain(engine, tick);
  const all = [...server.table(TABLES.setLogs).values()];
  console.log(`SCRATCH edit live=${server.live(TABLES.setLogs).length} deleted=${all.filter((r) => r.deleted_at).map((r) => r.set_number).join(',') || '-'} set1 weight=${all.find((r) => r.set_number === 1)?.weight} logged_on_pro=${String(all.find((r) => r.set_number === 1)?.logged_on_pro)}`);
  assert.equal(server.live(TABLES.setLogs).length, 15);
});
