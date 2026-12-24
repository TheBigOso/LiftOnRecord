/// <reference types="node" />
/**
 * Node unit test for the Stats server adapter (server wave 2, stream s8), against a fake Supabase client.
 * Run with scripts/check-stats-server.py. Nothing here talks to a real server.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { StatsCallError, dayKey, exercisePeriods, exerciseStats, latestBodyWeight, totalStats, weightMovedByRange, type StatsClient } from './adapter';

type Answer = { data: unknown; error: { message?: string; code?: string } | null; status?: number };

class FakeClient implements StatsClient {
  calls: { fn: string; args?: Record<string, unknown> }[] = [];
  queries: string[] = [];
  answers: Record<string, Answer | 'throw'> = {};
  table: Answer = { data: [], error: null, status: 200 };

  rpc(fn: string, args?: Record<string, unknown>) {
    this.calls.push({ fn, args });
    const answer = this.answers[fn] ?? { data: [], error: null, status: 200 };
    return answer === 'throw' ? Promise.reject(new TypeError('Failed to fetch')) : Promise.resolve(answer);
  }
  from(table: string) {
    const log = this.queries;
    const answer = () => Promise.resolve(this.table);
    return {
      select(columns: string) {
        log.push(`from ${table} select ${columns}`);
        return {
          eq(column: string, value: string) {
            log.push(`eq ${column} ${value}`);
            return {
              order(column: string, options: { ascending: boolean }) {
                log.push(`order ${column} ${options.ascending ? 'asc' : 'desc'}`);
                return {
                  limit(n: number) {
                    log.push(`limit ${n}`);
                    return answer();
                  },
                };
              },
            };
          },
        };
      },
    };
  }
}

const ok = (data: unknown): Answer => ({ data, error: null, status: 200 });

test('Total workout adds up stats_total and takes the bars from stats_total_exercises', async () => {
  const client = new FakeClient();
  client.answers.stats_total = ok([
    { session_id: 'a', day: '2026-12-01', status: 'finished', name: '', groups: ['Chest'], minutes: 45.5, sets: 10.5, reps: 90, moved: '12000.5', best_lift: 225 },
    { session_id: 'b', day: '2026-12-08', status: 'in_progress', name: 'Push', groups: ['Chest'], minutes: null, sets: 4, reps: 32, moved: 5000, best_lift: 245 },
  ]);
  client.answers.stats_total_exercises = ok([
    { exercise_id: 'barbell-bench-press', sessions: 2, sets: 9, reps: 70, moved: 15000.5, top_weight: 245 },
    { exercise_id: 'push-up', sessions: 1, sets: 5.5, reps: 52, moved: 2000, top_weight: 0 },
  ]);
  const total = await totalStats(client, { days: 7, unit: 'kg', today: '2026-12-08' }, (id) => `Name of ${id}`);
  assert.deepEqual(client.calls.map((c) => c.fn).sort(), ['stats_total', 'stats_total_exercises']);
  assert.deepEqual(client.calls[0].args, { p_days: 7, p_unit: 'kg', p_today: '2026-12-08' });
  assert.equal(total.moved, 17000.5);
  assert.equal(total.workouts, 2);
  assert.equal(total.sets, 14.5, 'half sets count 0.5 as the server sends them');
  assert.equal(total.minutes, 46, 'a workout with no minutes adds nothing');
  assert.equal(total.bestLift, 245);
  assert.deepEqual(total.bars, [
    { id: 'barbell-bench-press', name: 'Name of barbell-bench-press', moved: 15000.5, reps: 70 },
    { id: 'push-up', name: 'Name of push-up', moved: 2000, reps: 52 },
  ]);
});

test('an empty range is all zeros, not an error', async () => {
  const total = await totalStats(new FakeClient(), { days: 1, unit: 'lb', today: '2026-12-08' }, String);
  assert.deepEqual(total, { moved: 0, workouts: 0, sets: 0, minutes: 0, bestLift: 0, bars: [] });
});

test('one exercise: a bar per session, change from the oldest to the newest, best one-rep max', async () => {
  const client = new FakeClient();
  client.answers.stats_exercise = ok([
    { session_id: 's1', day: '2026-11-20', status: 'finished', top_weight: 155, top_reps: 8, sets: 4, reps: 32, moved: 4800, one_rep_max: 196.3 },
    { session_id: 's2', day: '2026-12-01', status: 'finished', top_weight: 165, top_reps: 6, sets: 4, reps: 28, moved: 4500, one_rep_max: 198 },
  ]);
  const stats = await exerciseStats(client, { exerciseId: 'barbell-bench-press', days: 30, unit: 'lb', today: '2026-12-08' }, (day) => `on ${day}`);
  assert.deepEqual(client.calls[0].args, { p_exercise_id: 'barbell-bench-press', p_days: 30, p_unit: 'lb', p_today: '2026-12-08' });
  assert.equal(stats.top, 165);
  assert.equal(stats.change, 10);
  assert.equal(stats.sessions, 2);
  assert.equal(stats.oneRepMax, 198);
  assert.equal(stats.moved, 9300);
  assert.deepEqual(stats.bars, [
    { key: 's1', day: '2026-11-20', label: 'on 2026-11-20', top: 155, reps: 8 },
    { key: 's2', day: '2026-12-01', label: 'on 2026-12-01', top: 165, reps: 6 },
  ]);
  client.answers.stats_exercise = ok([{ session_id: 's1', day: '2026-11-20', top_weight: 0, top_reps: 15, moved: 0, one_rep_max: 0 }]);
  const one = await exerciseStats(client, { exerciseId: 'push-up', days: 30, unit: 'lb', today: '2026-12-08' }, String);
  assert.equal(one.change, null, 'one session has no change');
  assert.equal(one.top, 0, 'bodyweight');
});

test('periods and the eleven ranges map row by row', async () => {
  const client = new FakeClient();
  client.answers.stats_exercise_periods = ok([
    { period_start: '2026-11-01', top_weight: 150, sessions: 3, sets: 12, moved: 9000, change: null },
    { period_start: '2026-12-01', top_weight: 165, sessions: 2, sets: 8, moved: 7000, change: 15 },
  ]);
  const periods = await exercisePeriods(client, { exerciseId: 'barbell-bench-press', period: 'month', unit: 'lb' });
  assert.deepEqual(client.calls[0].args, { p_exercise_id: 'barbell-bench-press', p_period: 'month', p_unit: 'lb' });
  assert.deepEqual(periods[0], { start: '2026-11-01', top: 150, sessions: 3, sets: 12, moved: 9000, change: null });
  assert.equal(periods[1].change, 15);

  client.answers.weight_moved_by_range = ok([
    { range_key: '1d', days: 1, workouts: 1, sets: 10, moved: 5000 },
    { range_key: 'all', days: null, workouts: 40, sets: 400, moved: 250000 },
  ]);
  const ranges = await weightMovedByRange(client, { unit: 'kg', today: '2026-12-08' });
  assert.deepEqual(client.calls[1].args, { p_unit: 'kg', p_today: '2026-12-08' });
  assert.deepEqual(ranges, [
    { key: '1d', days: 1, workouts: 1, sets: 10, moved: 5000 },
    { key: 'all', days: null, workouts: 40, sets: 400, moved: 250000 },
  ]);
});

test('no connection and refusals come back as StatsCallError with the reason', async () => {
  const client = new FakeClient();
  client.answers.stats_exercise = 'throw';
  await assert.rejects(exerciseStats(client, { exerciseId: 'x', days: 1, unit: 'lb', today: '2026-12-08' }, String), (e: unknown) => e instanceof StatsCallError && e.reason === 'offline');
  client.answers.stats_exercise = { data: null, error: { message: 'busy' }, status: 503 };
  await assert.rejects(exerciseStats(client, { exerciseId: 'x', days: 1, unit: 'lb', today: '2026-12-08' }, String), (e: unknown) => e instanceof StatsCallError && e.reason === 'offline');
  client.answers.stats_exercise = { data: null, error: { message: 'permission denied for function' }, status: 403 };
  await assert.rejects(exerciseStats(client, { exerciseId: 'x', days: 1, unit: 'lb', today: '2026-12-08' }, String), (e: unknown) => e instanceof StatsCallError && e.reason === 'refused');
});

test('body weight is the newest of the person own weigh-ins, as typed', async () => {
  const client = new FakeClient();
  client.table = ok([{ weight: '198.5', unit: 'lb', logged_at: '2026-12-07T08:00:00Z' }]);
  const latest = await latestBodyWeight(client, 'user-1');
  assert.deepEqual(latest, { weight: 198.5, unit: 'lb' });
  assert.deepEqual(client.queries, ['from body_weight_logs select weight, unit, logged_at', 'eq user_id user-1', 'order logged_at desc', 'limit 1']);
  client.table = ok([]);
  assert.equal(await latestBodyWeight(client, 'user-1'), null, 'none logged yet');
  client.table = { data: null, error: { message: 'offline' }, status: 0 };
  assert.equal(await latestBodyWeight(client, 'user-1'), null);
  client.table = ok([{ weight: 90, unit: 'kg' }]);
  assert.deepEqual(await latestBodyWeight(client, 'user-1'), { weight: 90, unit: 'kg' });
});

test('the day the range counts back from is the local day', () => {
  assert.equal(dayKey(new Date(2026, 0, 5, 23, 30)), '2026-01-05');
  assert.equal(dayKey(new Date(2026, 11, 31, 0, 1)), '2026-12-31');
});
