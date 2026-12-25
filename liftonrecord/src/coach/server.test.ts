/// <reference types="node" />
/**
 * Node unit test for the AI coach's server adapter (server wave 2, stream s11). Run with
 * scripts/check-coach-dev-server.py, which compiles it to plain JavaScript and runs it with `node --test`.
 * A fake fetch stands in for the Rust api and a fake Supabase for coach_messages and coach_messages_left.
 * Nothing here talks to a real server.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  createApi,
  busyLine,
  createCoachServer,
  failedLine,
  limitLine,
  localDay,
  needsProLine,
  notSetUpLine,
  offlineLine,
  signInLine,
  type SupabaseLike,
} from './server';

type Sent = { url: string; method: string; headers: Record<string, string>; body: Record<string, unknown> | null };
type Answer = { status: number; body?: unknown; raw?: string } | 'drop';

/** A fake api: answers from a queue, records every request. */
function fakeApi(answers: Answer[], baseUrl = 'https://api.test') {
  const sent: Sent[] = [];
  const fetchApi = createApi({
    baseUrl: () => baseUrl,
    accessToken: async () => 'token-1',
    fetch: async (url, init) => {
      sent.push({ url, method: init.method, headers: init.headers, body: init.body ? JSON.parse(init.body) : null });
      const answer = answers.shift() ?? { status: 500 };
      if (answer === 'drop') throw new TypeError('Network request failed');
      const text = answer.raw ?? (answer.body === undefined ? '' : JSON.stringify(answer.body));
      return { ok: answer.status >= 200 && answer.status < 300, status: answer.status, text: async () => text };
    },
  });
  return { fetchApi, sent };
}

const reply = {
  id: 'r1',
  reply: 'Do three sets.',
  suggested_plan: null,
  messages_left: 29,
  model: 'claude-sonnet-5-5',
  cost_cents: 0.42,
};

function errorBody(code: string, message = 'x') {
  return { error: { code, message } };
}

let ids = 0;
function server(answers: Answer[], options: { baseUrl?: string; supabase?: SupabaseLike | null; on?: boolean } = {}) {
  const api = fakeApi(answers, options.baseUrl);
  const coach = createCoachServer({
    fetchApi: api.fetchApi,
    supabase: () => options.supabase ?? null,
    isOn: () => options.on ?? true,
    newId: () => `id-${++ids}`,
    today: () => '2026-12-08',
  });
  return { coach, sent: api.sent };
}

test('a reply comes back with the message, client_id header, about and critique', async () => {
  const { coach, sent } = server([{ status: 200, body: reply }]);
  const result = await coach.send('  How many sets?  ', { about: { exercise_id: 'pull-up' }, critique: true });
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.reply.messages_left, 29);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].url, 'https://api.test/v1/coach/messages');
  assert.equal(sent[0].method, 'POST');
  assert.equal(sent[0].headers.Authorization, 'Bearer token-1');
  assert.equal(sent[0].body?.message, 'How many sets?');
  assert.deepEqual(sent[0].body?.about, { exercise_id: 'pull-up' });
  assert.equal(sent[0].body?.critique, true);
  assert.equal(sent[0].headers['x-client-id'], sent[0].body?.client_id);
  assert.equal(coach.pendingClientId(), null);
});

test('each error code gives the right line', async () => {
  const cases: [Answer, string, string][] = [
    [{ status: 402, body: errorBody('needs_pro') }, 'needs_pro', needsProLine],
    [{ status: 429, body: errorBody('daily_limit') }, 'daily_limit', limitLine],
    [{ status: 503, body: errorBody('coach_busy') }, 'coach_busy', busyLine],
    ['drop', 'offline', offlineLine],
    [{ status: 401, body: errorBody('unauthorized') }, 'unauthorized', signInLine],
    [{ status: 503, body: errorBody('not_configured') }, 'not_configured', notSetUpLine],
    [{ status: 500, raw: '<html>proxy</html>' }, 'internal', failedLine],
  ];
  for (const [answer, code, line] of cases) {
    const { coach } = server([answer]);
    const result = await coach.send('Plan my week');
    assert.equal(result.ok, false, code);
    if (result.ok) continue;
    assert.equal(result.code, code);
    assert.equal(result.line, line, code);
    assert.equal(result.keepDraft, true, `${code} keeps the typed draft`);
    assert.equal(result.openGoPro, code === 'needs_pro', `${code} openGoPro`);
    assert.equal(result.limitReached, code === 'daily_limit', `${code} limitReached`);
  }
});

test('no api address: not set up, nothing sent', async () => {
  const { coach, sent } = server([], { baseUrl: '' });
  const result = await coach.send('Hello');
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.line, notSetUpLine);
  assert.equal(sent.length, 0);
});

test('client_id is reused when the same message is sent again after no connection or a busy coach', async () => {
  const { coach, sent } = server(['drop', { status: 503, body: errorBody('coach_busy') }, { status: 200, body: reply }, { status: 200, body: reply }]);
  const first = await coach.send('Plan my week');
  assert.equal(first.ok, false);
  const kept = coach.pendingClientId();
  assert.ok(kept);
  await coach.send('Plan my week ');
  await coach.send('Plan my week');
  assert.equal(sent.length, 3);
  assert.equal(sent[0].body?.client_id, kept);
  assert.equal(sent[1].body?.client_id, kept);
  assert.equal(sent[2].body?.client_id, kept);
  assert.equal(sent[2].headers['x-client-id'], kept);
  // After it went through, a new message gets a new id.
  await coach.send('Plan my week');
  assert.notEqual(sent[3].body?.client_id, kept);
});

test('different words after a failure, or a refusal that is not worth retrying, get a new client_id', async () => {
  const { coach, sent } = server(['drop', { status: 402, body: errorBody('needs_pro') }, { status: 200, body: reply }]);
  await coach.send('Plan my week');
  await coach.send('Swap an exercise');
  assert.notEqual(sent[0].body?.client_id, sent[1].body?.client_id);
  assert.equal(coach.pendingClientId(), null);
  await coach.send('Swap an exercise');
  assert.notEqual(sent[1].body?.client_id, sent[2].body?.client_id);
});

test('an empty or too long message is refused without a call', async () => {
  const { coach, sent } = server([]);
  const empty = await coach.send('   ');
  const long = await coach.send('a'.repeat(2001));
  assert.equal(empty.ok, false);
  assert.equal(long.ok, false);
  assert.equal(sent.length, 0);
});

function fakeSupabase(rows: unknown[], left: unknown, calls: string[]): SupabaseLike {
  return {
    from(table) {
      calls.push(`from:${table}`);
      return {
        select(columns) {
          calls.push(`select:${columns}`);
          return {
            order(column, options) {
              calls.push(`order:${column}:${options.ascending}`);
              return {
                limit(count) {
                  calls.push(`limit:${count}`);
                  return Promise.resolve({ data: rows, error: null });
                },
              };
            },
          };
        },
      };
    },
    rpc(fn, args) {
      calls.push(`rpc:${fn}:${JSON.stringify(args)}`);
      return Promise.resolve({ data: left, error: null });
    },
  };
}

test('history reads own coach_messages newest first and gives them oldest first, with cost for coach lines', async () => {
  const calls: string[] = [];
  const rows = [
    { id: 'b', role: 'coach', body: 'Try these.', suggested_plan: { name: 'Legs', exercises: [] }, model: 'm', cost_cents: '0.4200', created_at: '2026-12-08T10:01:00Z' },
    { id: 'a', role: 'user', body: 'Legs?', suggested_plan: null, model: null, cost_cents: null, created_at: '2026-12-08T10:00:00Z' },
  ];
  const { coach } = server([], { supabase: fakeSupabase(rows, 30, calls) });
  const history = await coach.history(50);
  assert.deepEqual(history.map((m) => [m.id, m.from]), [['a', 'me'], ['b', 'coach']]);
  assert.equal(history[1].costCents, 0.42);
  assert.equal(history[1].model, 'm');
  assert.equal(history[0].costCents, null);
  assert.deepEqual(history[1].suggestedPlan, { name: 'Legs', exercises: [] });
  assert.ok(calls.includes('from:coach_messages'));
  assert.ok(calls.includes('order:created_at:false'));
  assert.ok(calls.includes('limit:50'));
});

test('messages left asks coach_messages_left for today on the phone', async () => {
  const calls: string[] = [];
  const { coach } = server([], { supabase: fakeSupabase([], 12, calls) });
  assert.equal(await coach.messagesLeft(), 12);
  assert.ok(calls.includes('rpc:coach_messages_left:{"on_day":"2026-12-08"}'));
});

test('switch off: history and messages left touch nothing', async () => {
  const calls: string[] = [];
  const { coach } = server([], { supabase: fakeSupabase([{ id: 'x' }], 3, calls), on: false });
  assert.deepEqual(await coach.history(), []);
  assert.equal(await coach.messagesLeft(), null);
  assert.equal(calls.length, 0);
});

test('localDay is YYYY-MM-DD on the local calendar', () => {
  assert.equal(localDay(new Date(2026, 0, 5, 23, 30)), '2026-01-05');
});
