/// <reference types="node" />
/**
 * Node unit test for the Developer panel's server adapter (server wave 2, stream s11). Run with
 * scripts/check-coach-dev-server.py, which compiles it to plain JavaScript and runs it with `node --test`.
 * A fake fetch stands in for the Rust api and a fake Supabase for developer_list, grant_developer,
 * remove_developer, my_friends and profile_cards. Nothing here talks to a real server.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  createApi,
  createDeveloperServer,
  failedLine,
  notDeveloperLine,
  notOwnerLine,
  notSetUpLine,
  offlineLine,
  ownerProtectedLine,
  ticketNumber,
  twoFactorLine,
  type SupabaseLike,
} from './server';

type Sent = { url: string; method: string; headers: Record<string, string>; body: Record<string, unknown> | null };
type Answer = { status: number; body?: unknown } | 'drop';

function fakeApi(answers: Answer[]) {
  const sent: Sent[] = [];
  const fetchApi = createApi({
    baseUrl: () => 'https://api.test/',
    accessToken: async () => 'token-2',
    fetch: async (url, init) => {
      sent.push({ url, method: init.method, headers: init.headers, body: init.body ? JSON.parse(init.body) : null });
      const answer = answers.shift() ?? { status: 500 };
      if (answer === 'drop') throw new TypeError('Failed to fetch');
      const text = answer.body === undefined ? '' : JSON.stringify(answer.body);
      return { ok: answer.status >= 200 && answer.status < 300, status: answer.status, text: async () => text };
    },
  });
  return { fetchApi, sent };
}

type RpcAnswer = { data?: unknown; error?: { message: string; hint?: string } | null };

function fakeSupabase(rpcs: Record<string, RpcAnswer>, cards: unknown[], calls: string[]): SupabaseLike {
  return {
    rpc(fn, args) {
      calls.push(`rpc:${fn}:${JSON.stringify(args ?? null)}`);
      const answer = rpcs[fn] ?? {};
      return Promise.resolve({ data: answer.data ?? null, error: answer.error ?? null });
    },
    from(table) {
      return {
        select(columns) {
          return {
            in(column, values) {
              calls.push(`from:${table}:${columns}:${column}:${values.join(',')}`);
              return Promise.resolve({ data: cards, error: null });
            },
          };
        },
      };
    },
  };
}

let ids = 0;
function server(answers: Answer[], options: { supabase?: SupabaseLike; on?: boolean } = {}) {
  const api = fakeApi(answers);
  const dev = createDeveloperServer({
    fetchApi: api.fetchApi,
    supabase: () => options.supabase ?? null,
    isOn: () => options.on ?? true,
    newId: () => `dev-id-${++ids}`,
  });
  return { dev, sent: api.sent };
}

const err = (code: string) => ({ error: { code, message: 'x' } });

test('tickets: GET with limit, numbers, statuses and kinds in the panel shape', async () => {
  const { dev, sent } = server([
    {
      status: 200,
      body: {
        tickets: [
          { number: 209, title: 'A', kind: 'new_idea', status: 'in_progress', github_issue: 12, attached_screen: '10 AI coach', created_at: 't' },
          { number: 'GYM-208', title: 'B', kind: null, status: 'done', github_issue: null, attached_screen: null, created_at: 't' },
        ],
        next_number: 210,
      },
    },
  ]);
  const result = await dev.tickets(20);
  assert.equal(sent[0].url, 'https://api.test/v1/dev/tickets?limit=20');
  assert.equal(sent[0].method, 'GET');
  assert.equal(sent[0].headers.Authorization, 'Bearer token-2');
  assert.ok(result.ok);
  if (!result.ok) return;
  assert.equal(result.nextNumber, 210);
  assert.deepEqual(result.tickets[0], { number: 'GYM-209', title: 'A', status: 'In progress', description: '', kind: 'New idea', attachedScreen: '10 AI coach' });
  assert.equal(result.tickets[1].number, 'GYM-208');
  assert.equal(result.tickets[1].status, 'Done');
  assert.equal(result.tickets[1].kind, undefined);
});

test('each refusal code gives the right line, and needs_two_factor sends to two-step sign in', async () => {
  const cases: [Answer, string, string][] = [
    [{ status: 403, body: err('needs_two_factor') }, 'needs_two_factor', twoFactorLine],
    [{ status: 403, body: err('not_developer') }, 'not_developer', notDeveloperLine],
    ['drop', 'offline', offlineLine],
    [{ status: 503, body: err('not_configured') }, 'not_configured', notSetUpLine],
    [{ status: 500 }, 'internal', failedLine],
  ];
  for (const [answer, code, line] of cases) {
    const { dev } = server([answer]);
    const result = await dev.tickets();
    assert.equal(result.ok, false, code);
    if (result.ok) continue;
    assert.equal(result.code, code);
    assert.equal(result.line, line);
    assert.equal(result.needsTwoFactor, code === 'needs_two_factor');
  }
});

test('draft: POST text and screen, kind mapped back', async () => {
  const { dev, sent } = server([{ status: 200, body: { title: 'Starred only switch', description: 'Add it.', kind: 'new_idea' } }]);
  const result = await dev.draft('  add a starred only switch ', '4 Pick exercises');
  assert.equal(sent[0].url, 'https://api.test/v1/dev/tickets/draft');
  assert.deepEqual(sent[0].body, { text: 'add a starred only switch', attached_screen: '4 Pick exercises' });
  assert.ok(result.ok);
  if (result.ok) assert.deepEqual(result.draft, { title: 'Starred only switch', description: 'Add it.', kind: 'New idea', layer: '' });
});

test('create: client_id reused after no connection, new after success; kind sent as the server key', async () => {
  const created = { number: 210, github_issue: 99, url: 'https://github.com/x/y/issues/99' };
  const { dev, sent } = server(['drop', { status: 200, body: created }, { status: 200, body: created }]);
  const ticket = { title: ' Fix it ', description: 'Now', kind: 'New idea' as const, attachedScreen: '10 AI coach' };
  const first = await dev.create(ticket);
  assert.equal(first.ok, false);
  if (!first.ok) assert.equal(first.line, offlineLine);
  const again = await dev.create(ticket);
  assert.ok(again.ok);
  if (again.ok) assert.equal(again.number, 'GYM-210');
  assert.equal(sent[0].body?.client_id, sent[1].body?.client_id);
  assert.equal(sent[1].headers['x-client-id'], sent[1].body?.client_id);
  assert.deepEqual(sent[1].body, { client_id: sent[1].body?.client_id, title: 'Fix it', description: 'Now', kind: 'new_idea', attached_screen: '10 AI coach' });
  await dev.create(ticket);
  assert.notEqual(sent[2].body?.client_id, sent[1].body?.client_id);
});

test('create: a changed ticket after a failure gets a new client_id; two-step refusal is not retried under it', async () => {
  const { dev, sent } = server(['drop', { status: 403, body: err('needs_two_factor') }, { status: 500 }]);
  await dev.create({ title: 'A', description: '', kind: 'Bug', attachedScreen: null });
  const refused = await dev.create({ title: 'A changed', description: '', kind: 'Bug', attachedScreen: null });
  assert.notEqual(sent[0].body?.client_id, sent[1].body?.client_id);
  assert.equal(refused.ok, false);
  if (!refused.ok) assert.equal(refused.needsTwoFactor, true);
  assert.equal(dev.pendingClientId(), null);
  assert.equal(sent[1].body?.attached_screen, undefined);
});

test('costs: GET days=30', async () => {
  const body = { days: [{ day: '2026-12-08', messages: 3, tokens_in: 10, tokens_out: 20, cost_cents: 1.5 }], total_cents: 1.5 };
  const { dev, sent } = server([{ status: 200, body }]);
  const result = await dev.costs(30);
  assert.equal(sent[0].url, 'https://api.test/v1/dev/costs?days=30');
  assert.ok(result.ok);
  if (result.ok) assert.equal(result.costs.total_cents, 1.5);
});

test('developers: developer_list with name#tag and the owner marked', async () => {
  const calls: string[] = [];
  const supabase = fakeSupabase(
    {
      developer_list: {
        data: [
          { user_id: 'u-owner', profile_name: 'TheBigOso', tag_number: 7777, role: 'owner', granted_at: 't' },
          { user_id: 'u-2', profile_name: 'Jordan', tag_number: 31, role: 'developer', granted_at: 't' },
        ],
      },
    },
    [],
    calls,
  );
  const { dev } = server([], { supabase });
  const result = await dev.developers();
  assert.ok(result.ok);
  if (!result.ok) return;
  assert.deepEqual(result.developers, [
    { id: 'u-owner', name: 'TheBigOso#7777', owner: true },
    { id: 'u-2', name: 'Jordan#0031', owner: false },
  ]);
});

test('friends without status: accepted friends only, developers left out, names from profile_cards', async () => {
  const calls: string[] = [];
  const supabase = fakeSupabase(
    {
      my_friends: {
        data: [
          { other_id: 'f1', state: 'friend', since: 't' },
          { other_id: 'u-2', state: 'friend', since: 't' },
          { other_id: 'f3', state: 'sent', since: 't' },
        ],
      },
    },
    [{ id: 'f1', profile_name: 'Sam', tag_number: 88 }],
    calls,
  );
  const { dev } = server([], { supabase });
  const result = await dev.friendsWithoutStatus(['u-owner', 'u-2']);
  assert.ok(result.ok);
  if (result.ok) assert.deepEqual(result.friends, [{ id: 'f1', name: 'Sam#0088' }]);
  assert.ok(calls.includes('from:profile_cards:id, profile_name, tag_number:id:f1'));
});

test('grant and remove: function hints become plain words', async () => {
  const calls: string[] = [];
  const supabase = fakeSupabase(
    {
      grant_developer: { error: { message: 'Only the owner can give or remove developer status.', hint: 'not_owner' } },
      remove_developer: { error: { message: 'The owner can never be removed.', hint: 'owner_protected' } },
    },
    [],
    calls,
  );
  const { dev } = server([], { supabase });
  const grant = await dev.grant('f1');
  const remove = await dev.remove('u-owner');
  assert.equal(grant.ok, false);
  assert.equal(remove.ok, false);
  if (!grant.ok) assert.equal(grant.line, notOwnerLine);
  if (!remove.ok) assert.equal(remove.line, ownerProtectedLine);
  assert.ok(calls.includes('rpc:grant_developer:{"target":"f1"}'));
  assert.ok(calls.includes('rpc:remove_developer:{"target":"u-owner"}'));
});

test('grant needing two-step sign in says so; a working grant answers ok', async () => {
  const calls: string[] = [];
  const twoStep = fakeSupabase({ grant_developer: { error: { message: 'Sign in with two-factor first.', hint: 'needs_two_factor' } } }, [], calls);
  const refused = await server([], { supabase: twoStep }).dev.grant('f1');
  assert.equal(refused.ok, false);
  if (!refused.ok) {
    assert.equal(refused.needsTwoFactor, true);
    assert.equal(refused.line, twoFactorLine);
  }
  const fine = fakeSupabase({ grant_developer: { data: { user_id: 'f1' } } }, [], calls);
  assert.equal((await server([], { supabase: fine }).dev.grant('f1')).ok, true);
});

test('switch off: Supabase calls touch nothing and say not set up', async () => {
  const calls: string[] = [];
  const supabase = fakeSupabase({}, [], calls);
  const { dev } = server([], { supabase, on: false });
  const result = await dev.developers();
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.line, notSetUpLine);
  assert.equal(calls.length, 0);
});

test('ticketNumber keeps GYM- numbers and formats plain ones', () => {
  assert.equal(ticketNumber(5), 'GYM-5');
  assert.equal(ticketNumber('GYM-7'), 'GYM-7');
});
