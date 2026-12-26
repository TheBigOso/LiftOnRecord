/// <reference types="node" />
/**
 * Node unit test for social/server.ts (server wave 2, stream s10) against a fake Supabase. Run with
 * scripts/check-social-server.py. Nothing here talks to a real server.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { FakeRaise, FakeSupabase } from './fake-supabase';
import {
  SocialError,
  blockUser,
  findPeople,
  fullName,
  loadBlocked,
  loadCards,
  loadFeed,
  loadFriendPage,
  loadFriends,
  loadInviteCode,
  newInviteCode,
  postPhotoComparison,
  redeemInviteCode,
  removePost,
  respondFriendRequest,
  sendFriendRequest,
  setKudos,
  shortDay,
  undoDecline,
  unblockUser,
  whenText,
  type SocialDb,
} from './server';

const ME = '00000000-0000-4000-8000-000000000001';
const JORDAN = '00000000-0000-4000-8000-000000000002';
const SKY = '00000000-0000-4000-8000-000000000003';
const DRE = '00000000-0000-4000-8000-000000000004';
const NOW = Date.parse('2026-12-08T12:00:00Z');

/** A fake server that behaves like migrations 4010 and 4040 for one signed-in person (ME), blocks included. */
function world() {
  const fake = new FakeSupabase();
  const friendships: { other: string; state: 'friend' | 'incoming' | 'sent' }[] = [
    { other: JORDAN, state: 'friend' },
    { other: DRE, state: 'friend' },
    { other: SKY, state: 'incoming' },
  ];
  const blocked = new Set<string>();
  fake.table('profile_cards').push(
    { id: ME, profile_name: 'Ryan', tag_number: 7, avatar_path: null },
    { id: JORDAN, profile_name: 'Jordan', tag_number: 412, avatar_path: 'jordan/a.jpg' },
    { id: SKY, profile_name: 'Sky', tag_number: 3141, avatar_path: null },
    { id: DRE, profile_name: 'Dre', tag_number: 1188, avatar_path: null }
  );
  const posts = [
    { post_id: 'p1', kind: 'record', author_id: JORDAN, payload: { exercise: 'Barbell Bench Press', lift: '225 lb for 3 reps' }, pose: null, last_taken_on: null, today_taken_on: null, posted_at: '2026-12-08T10:00:00Z', kudos_count: 7, kudos_by_me: false },
    { post_id: 'p2', kind: 'photos', author_id: ME, payload: {}, pose: 'front', last_taken_on: '2026-09-01', today_taken_on: '2026-12-01', posted_at: '2026-12-08T07:00:00Z', kudos_count: '4', kudos_by_me: true },
    {
      post_id: 'p4', kind: 'shared', author_id: DRE, posted_at: '2026-12-07T09:00:00Z', kudos_count: 5, kudos_by_me: false, pose: null, last_taken_on: null, today_taken_on: null,
      payload: { what: 'routine', title: 'Pull day', exercises: [{ name: 'Barbell Deadlift', sets: 5, reps: 5, weight: '315 lb' }, { name: 'Pull-up', sets: '4', reps: 8 }, { sets: 1 }], saves: 12, with_weights: true },
    },
    { post_id: 'p9', kind: 'challenge', author_id: DRE, payload: {}, pose: null, last_taken_on: null, today_taken_on: null, posted_at: '2026-12-06T09:00:00Z', kudos_count: 0, kudos_by_me: false },
  ];
  fake
    .on('my_friends', () => friendships.filter((f) => !blocked.has(f.other)).map((f) => ({ other_id: f.other, state: f.state, since: '2026-12-01T00:00:00Z' })))
    .on('activity_feed', () => posts.filter((p) => !blocked.has(p.author_id)))
    .on('find_people', (args) =>
      fake.table('profile_cards').filter((c) => !blocked.has(String(c.id)) && String(c.profile_name).toLowerCase().startsWith(String(args.q).toLowerCase()))
    )
    .on('send_friend_request', (args) => (args.target === SKY ? 'friends' : 'sent'))
    .on('respond_friend_request', (args) => {
      if (args.other !== SKY) throw new FakeRaise('no_request');
      return args.accept ? 'friends' : 'declined';
    })
    .on('undo_decline', () => false)
    .on('block_user', (args) => {
      blocked.add(String(args.other));
      fake.table('blocks').push({ blocker_id: ME, blocked_id: args.other });
    })
    .on('unblock_user', (args) => blocked.delete(String(args.other)))
    .on('friend_sharing', (args) =>
      args.other === JORDAN ? [{ workouts: true, stats: true, body_weight: false, photos: true, leaderboards: false }] : []
    )
    .on('friend_workouts', () => [
      { id: 'w1', day: '2026-12-07', name: 'Legs', status: 'finished' },
      { id: 'w2', day: '2026-12-03', name: 'Push', status: 'finished' },
    ])
    .on('new_invite_code', () => 'ABCD-EF23')
    .on('redeem_invite_code', (args) => {
      if (args.code_text === 'MINE-0000') throw new FakeRaise('own_code');
      if (args.code_text !== 'K7Q2-9XPM') throw new FakeRaise('invalid_code');
      return 'sent';
    })
    .on('post_photo_comparison', (args) => {
      if (args.last_id === 'free') throw new FakeRaise('pro_only');
      return 'post-1';
    })
    .on('remove_photo_post', () => true);
  return { fake, db: fake as unknown as SocialDb, blocked };
}

test('friends, requests and sent requests come from my_friends; names from profile_cards', async () => {
  const { db, fake } = world();
  const lists = await loadFriends(db);
  assert.deepEqual(lists, { friends: [JORDAN, DRE], incoming: [SKY], sent: [] });
  const cards = await loadCards(db, [...lists.friends, ...lists.incoming, JORDAN]);
  assert.equal(cards[JORDAN].profileName, 'Jordan#0412');
  assert.equal(cards[SKY].profileName, 'Sky#3141');
  assert.equal(cards[JORDAN].avatarPath, 'jordan/a.jpg');
  // Each id asked once.
  const select = fake.calls.find((call) => call.name === 'profile_cards');
  assert.deepEqual(select?.filters?.[0].value, [JORDAN, DRE, SKY]);
  assert.deepEqual(await loadCards(db, []), {});
  assert.equal(fullName('Sam', 7), 'Sam#0007');
});

test('search sends the typed text, and a short text asks nothing', async () => {
  const { db, fake } = world();
  assert.deepEqual(await findPeople(db, ' j'), []);
  assert.equal(fake.rpcNames().length, 0);
  const found = await findPeople(db, 'jor');
  assert.deepEqual(found.map((card) => card.profileName), ['Jordan#0412']);
  assert.deepEqual(fake.calls[0].args, { q: 'jor', how_many: 20 });
});

test('friend request answers: sent, or friends when they had already asked', async () => {
  const { db, fake } = world();
  assert.equal(await sendFriendRequest(db, JORDAN), 'sent');
  assert.equal(await sendFriendRequest(db, SKY), 'friends');
  assert.deepEqual(fake.calls[0].args, { target: JORDAN });
  await respondFriendRequest(db, SKY, true);
  assert.deepEqual(fake.calls[2].args, { other: SKY, accept: true });
  assert.equal(await undoDecline(db, SKY), false);
});

test('a refused call carries plain words, and a dropped signal says so', async () => {
  const { db, fake } = world();
  await assert.rejects(respondFriendRequest(db, JORDAN, true), (error: unknown) => {
    assert.ok(error instanceof SocialError);
    assert.equal(error.code, 'no_request');
    assert.equal(error.message, 'That request is no longer there.');
    return true;
  });
  await assert.rejects(redeemInviteCode(db, 'NOPE-NOPE'), /That invite code does not work/);
  await assert.rejects(redeemInviteCode(db, 'MINE-0000'), /That is your own invite code/);
  await assert.rejects(postPhotoComparison(db, 'free', 'b'), /part of Pro/);
  fake.offline = true;
  await assert.rejects(loadFriends(db), (error: unknown) => error instanceof SocialError && error.code === 'offline');
  await assert.rejects(loadCards(db, [JORDAN]), (error: unknown) => error instanceof SocialError && error.code === 'offline');
});

test('feed rows map to the Post shape: own posts are "me", own kudos comes off the count, unknown kinds are skipped', async () => {
  const { db } = world();
  const feed = await loadFeed(db, ME, undefined, NOW);
  assert.deepEqual(feed.posts.map((post) => post.id), ['p1', 'p2', 'p4']);
  assert.deepEqual(feed.kudosByMe, ['p2']);
  assert.deepEqual(feed.authors, [JORDAN, DRE]);
  assert.equal(feed.oldest, '2026-12-06T09:00:00Z');
  const [record, photos, shared] = feed.posts;
  assert.deepEqual(record, { id: 'p1', author: JORDAN, when: '2 h ago', kudos: 7, kind: 'record', exercise: 'Barbell Bench Press', lift: '225 lb for 3 reps' });
  assert.deepEqual(photos, { id: 'p2', author: 'me', when: '5 h ago', kudos: 3, kind: 'photos', pose: 'Front', before: 'Sep 1', after: 'Dec 1' });
  assert.equal(shared.kind, 'shared');
  if (shared.kind === 'shared') {
    assert.equal(shared.when, 'Yesterday');
    assert.equal(shared.withWeights, true);
    assert.equal(shared.saves, 12);
    assert.deepEqual(shared.exercises, [
      { name: 'Barbell Deadlift', sets: 5, reps: 5, weight: '315 lb' },
      { name: 'Pull-up', sets: 4, reps: 8 },
    ]);
  }
});

test('a blocked person disappears: friends, requests, feed and search', async () => {
  const { db, fake } = world();
  await blockUser(db, JORDAN);
  assert.deepEqual(fake.calls[0].args, { other: JORDAN });
  assert.deepEqual(await loadBlocked(db), [JORDAN]);
  const lists = await loadFriends(db);
  assert.ok(!lists.friends.includes(JORDAN));
  const feed = await loadFeed(db, ME, undefined, NOW);
  assert.ok(feed.posts.every((post) => post.author !== JORDAN));
  assert.deepEqual(await findPeople(db, 'jor'), []);
  assert.equal(await unblockUser(db, JORDAN), true);
  assert.deepEqual((await findPeople(db, 'jor')).map((card) => card.id), [JORDAN]);
});

test('kudos uses the right column for each kind of post, and takes back only my own', async () => {
  const { db, fake } = world();
  await setKudos(db, ME, { id: 'p1', kind: 'record' }, true);
  await setKudos(db, ME, { id: 'p2', kind: 'photos' }, true);
  assert.deepEqual(fake.table('kudos'), [{ activity_post_id: 'p1' }, { photo_post_id: 'p2' }]);
  fake.table('kudos').forEach((row) => (row.user_id = ME));
  fake.table('kudos').push({ user_id: JORDAN, activity_post_id: 'p1' });
  await setKudos(db, ME, { id: 'p1', kind: 'record' }, false);
  assert.deepEqual(fake.table('kudos'), [{ photo_post_id: 'p2', user_id: ME }, { user_id: JORDAN, activity_post_id: 'p1' }]);
});

test('Remove: photo posts through remove_photo_post, other posts get removed_at', async () => {
  const { db, fake } = world();
  fake.table('activity_posts').push({ id: 'p3', removed_at: null });
  await removePost(db, { id: 'p2', kind: 'photos' });
  await removePost(db, { id: 'p3', kind: 'workout' }, new Date(NOW));
  assert.deepEqual(fake.calls[0], { kind: 'rpc', name: 'remove_photo_post', args: { post: 'p2' } });
  assert.equal(fake.table('activity_posts')[0].removed_at, '2026-12-08T12:00:00.000Z');
  assert.equal(await postPhotoComparison(db, 'a', 'b'), 'post-1');
  assert.deepEqual(fake.calls.at(-1)?.args, { last_id: 'a', today_id: 'b' });
});

test('invite code: the working one is read, a first one is made, a new one replaces it', async () => {
  const { db, fake } = world();
  assert.equal(await loadInviteCode(db), 'ABCD-EF23');
  assert.deepEqual(fake.rpcNames(), ['new_invite_code']);
  fake.table('invite_codes').push({ code: 'OLD1-OLD2', revoked_at: '2026-12-01' }, { code: 'K7Q2-9XPM', revoked_at: null });
  assert.equal(await loadInviteCode(db), 'K7Q2-9XPM');
  assert.deepEqual(fake.rpcNames(), ['new_invite_code']);
  assert.equal(await newInviteCode(db), 'ABCD-EF23');
  assert.equal(await redeemInviteCode(db, 'K7Q2-9XPM'), 'sent');
});

test("a friend's page shows only what they turned on; someone not a friend is not available", async () => {
  const { db, fake } = world();
  const page = await loadFriendPage(db, JORDAN, new Date(NOW));
  assert.deepEqual(page?.sharing, { workouts: true, stats: true, bodyWeight: false, photos: true, leaderboards: false });
  assert.equal(page?.shown.workouts, '2 workouts in the last 7 days');
  assert.equal(page?.shown.photos, 'Posts comparisons to friends');
  assert.equal(page?.shown.bodyWeight, undefined);
  assert.deepEqual(fake.calls.at(-1)?.args, { friend: JORDAN, p_days: 7 });
  assert.equal(await loadFriendPage(db, SKY, new Date(NOW)), null);
});

test('time and day words', () => {
  assert.equal(whenText('2026-12-08T11:59:40Z', NOW), 'Just now');
  assert.equal(whenText('2026-12-08T11:48:00Z', NOW), '12 min ago');
  assert.equal(whenText('2026-12-05T12:00:00Z', NOW), '3 days ago');
  assert.equal(whenText('2026-11-20T12:00:00Z', NOW), 'Nov 20');
  assert.equal(shortDay('2026-01-09'), 'Jan 9');
  assert.equal(shortDay(null), '');
});
