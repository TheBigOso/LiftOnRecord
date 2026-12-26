/// <reference types="node" />
/**
 * Node unit test for leaderboard/server.ts (server wave 2, stream s10) against a fake Supabase. Run with
 * scripts/check-social-server.py. Nothing here talks to a real server.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { FakeSupabase } from '../social/fake-supabase';

import {
  LeaderboardError,
  emptyRanking,
  loadPrefs,
  loadRanking,
  prefsFromRow,
  prefsRow,
  rankingArgs,
  savePrefs,
  type LeaderboardDb,
  type RankingAsk,
} from './server';

const ME = '00000000-0000-4000-8000-000000000001';
const MAYA = '00000000-0000-4000-8000-000000000002';
const DAN = '00000000-0000-4000-8000-000000000003';
const BLOCKED = '00000000-0000-4000-8000-000000000004';

const bench: RankingAsk = { scope: 'friends', exercise: 'barbell-bench-press', rangeKey: '90d', classes: [], ageGroup: '30s', sort: 'ratio', direction: 'desc' };

/** A fake leaderboard(): Pro only (GYM-150), and a blocked lifter never comes back (the server checks blocks). */
function world(pro = true) {
  const fake = new FakeSupabase();
  const blocked = new Set<string>([BLOCKED]);
  fake.table('profile_cards').push(
    { id: ME, profile_name: 'Ryan', tag_number: 7 },
    { id: MAYA, profile_name: 'IronMaya', tag_number: 2041 },
    { id: DAN, profile_name: 'DeadliftDan', tag_number: 99 },
    { id: BLOCKED, profile_name: 'Blocked', tag_number: 1 }
  );
  const rows = [
    { rank: 1, user_id: DAN, is_me: false, best_weight: '315.0', best_reps: 3, moved: '24000.0', ratio: '1.38', ratio_hidden: false, held_count: 0 },
    { rank: 3, user_id: MAYA, is_me: false, best_weight: 135, best_reps: 8, moved: 9000, ratio: null, ratio_hidden: true, held_count: 0 },
    { rank: 2, user_id: ME, is_me: true, best_weight: 225, best_reps: 5, moved: 18000, ratio: 1.15, ratio_hidden: false, held_count: 1 },
    { rank: 4, user_id: BLOCKED, is_me: false, best_weight: 500, best_reps: 1, moved: 99999, ratio: 2.5, ratio_hidden: false, held_count: 0 },
  ];
  fake.on('leaderboard', (args) => {
    if (!pro) return [];
    return rows
      .filter((row) => !blocked.has(row.user_id))
      .map((row) => (args.exercise === 'all' ? { ...row, ratio: null, ratio_hidden: false } : row));
  });
  return { fake, db: fake as unknown as LeaderboardDb, blocked };
}

test('the choices go to leaderboard() by their real names', () => {
  assert.deepEqual(rankingArgs({ ...bench, classes: [210, 190] }), {
    scope: 'friends',
    exercise: 'barbell-bench-press',
    range_name: '90d',
    classes: [190, 210],
    // Age groups are for World only.
    age_group_key: 'all',
    sort: 'ratio',
    direction: 'desc',
  });
  // On All exercises the sort is always weight moved (GYM-191).
  const all = rankingArgs({ ...bench, scope: 'world', exercise: 'all' });
  assert.equal(all.sort, 'moved');
  assert.equal(all.age_group_key, '30s');
});

test('Free gets no rows and no call (GYM-150)', async () => {
  const { db, fake } = world();
  const ranking = await loadRanking(db, bench, 'Ryan#0007', 'free');
  assert.deepEqual(ranking, { rows: [], myHeld: 0, sort: 'ratio' });
  assert.equal(fake.calls.length, 0);
  // Even if the server were asked, a Free caller gets nothing back.
  const free = world(false);
  assert.deepEqual((await loadRanking(free.db, bench, 'Ryan#0007', 'pro')).rows, []);
  assert.deepEqual(emptyRanking({ exercise: 'all', sort: 'ratio' }).sort, 'moved');
});

test('rows map to the Ranking shape: names, my own row, a hidden ratio, held lifts only on my row', async () => {
  const { db, fake } = world();
  const ranking = await loadRanking(db, bench, 'Ryan#0007', 'pro');
  assert.deepEqual(ranking.rows, [
    { rank: 1, id: DAN, name: 'DeadliftDan#0099', isMe: false, bestWeight: 315, bestReps: 3, moved: 24000, ratio: 1.38 },
    { rank: 2, id: 'me', name: 'Ryan#0007', isMe: true, bestWeight: 225, bestReps: 5, moved: 18000, ratio: 1.15 },
    { rank: 3, id: MAYA, name: 'IronMaya#2041', isMe: false, bestWeight: 135, bestReps: 8, moved: 9000, ratio: 'hidden' },
  ]);
  assert.equal(ranking.myHeld, 1);
  assert.equal(ranking.sort, 'ratio');
  // Names are asked only for other people.
  const names = fake.calls.find((call) => call.name === 'profile_cards');
  assert.deepEqual(names?.filters?.[0].value, [DAN, MAYA]);
});

test('a blocked lifter disappears from the board', async () => {
  const { db, blocked } = world();
  blocked.delete(BLOCKED);
  assert.ok((await loadRanking(db, bench, 'Me', 'pro')).rows.some((row) => row.id === BLOCKED));
  blocked.add(BLOCKED);
  assert.ok((await loadRanking(db, bench, 'Me', 'pro')).rows.every((row) => row.id !== BLOCKED));
});

test('All exercises has no ratio column', async () => {
  const { db } = world();
  const ranking = await loadRanking(db, { ...bench, exercise: 'all' }, 'Me', 'pro');
  assert.ok(ranking.rows.every((row) => row.ratio === null));
  assert.equal(ranking.sort, 'moved');
});

test('a dropped signal is an offline error with plain words', async () => {
  const { db, fake } = world();
  fake.offline = true;
  await assert.rejects(loadRanking(db, bench, 'Me', 'pro'), (error: unknown) => {
    assert.ok(error instanceof LeaderboardError);
    assert.equal(error.code, 'offline');
    assert.match(error.message, /No connection/);
    return true;
  });
});

test('leaderboard_prefs: saved through the sync engine with the person id as the row id, read back the same', async () => {
  const written: { table: string; values: Record<string, unknown> }[] = [];
  const engine = { write: async (table: string, values: Record<string, unknown>) => void written.push({ table, values }) };
  const prefs = { world: true, weightClass: false, ratio: true, ageGroup: false, tickedClasses: [210, 190, 190, 195], starredClasses: [200], openingSort: 'ratio' as const };
  await savePrefs(engine, ME, prefs);
  assert.equal(written[0].table, 'leaderboard_prefs');
  assert.deepEqual(written[0].values, {
    id: ME,
    user_id: ME,
    world: true,
    weight_class: false,
    ratio: true,
    age_group: false,
    // Only real classes (100 to 500 in 10 lb steps), once each, in order: the server's check would refuse others.
    ticked_classes: [190, 210],
    starred_classes: [200],
    opening_sort: 'ratio',
  });
  const { db, fake } = world();
  assert.equal(await loadPrefs(db, ME), null);
  fake.table('leaderboard_prefs').push({ ...written[0].values });
  assert.deepEqual(await loadPrefs(db, ME), { ...prefs, tickedClasses: [190, 210] });
  assert.deepEqual(prefsFromRow({ ...prefsRow(ME, prefs), opening_sort: 'odd', ticked_classes: null }).openingSort, 'moved');
});
