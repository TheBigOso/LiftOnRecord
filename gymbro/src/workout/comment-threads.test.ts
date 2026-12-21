/// <reference types="node" />
/**
 * Node unit test for workout/comment-threads.ts (GYM-15.4): App team replies sit under the comment they answer,
 * only the admin can write one, and the commenter is told. Run with scripts/check-stats-server.py.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { appTeamDraft, appTeamPostedText, appTeamReply, canReplyAsAppTeam, commentThreads } from './comment-threads';
import type { Comment } from './stand-in';

const c = (id: string, minutesAgo: number, likes: number, extra: Partial<Comment> = {}): Comment => ({ id, author: `user-${id}#0001`, text: id, minutesAgo, likes, ...extra });

const list: Comment[] = [
  c('c1', 90, 12),
  c('c2', 600, 30),
  c('c3', 20, 2),
  c('team-1', 300, 4, { author: 'TheBigOso#7777', appTeam: true, replyTo: 'c2' }),
  c('team-2', 10, 0, { author: 'TheBigOso#7777', appTeam: true, replyTo: 'c2' }),
];

test('replies sit under their comment, oldest first, and do not count as top-level comments', () => {
  const threads = commentThreads(list, 'newest');
  assert.deepEqual(threads.map((t) => t.comment.id), ['c3', 'c1', 'c2']);
  assert.deepEqual(threads[2].replies.map((r) => r.id), ['team-1', 'team-2']);
  assert.deepEqual(threads[0].replies, []);
});

test('Most liked orders the top-level comments by likes; a reply never jumps ahead of its comment', () => {
  const threads = commentThreads([...list, c('team-3', 5, 99, { appTeam: true, replyTo: 'c3' })], 'liked');
  assert.deepEqual(threads.map((t) => t.comment.id), ['c2', 'c1', 'c3']);
  assert.deepEqual(threads[2].replies.map((r) => r.id), ['team-3']);
});

test('a reply whose comment was deleted still shows, as a top-level comment', () => {
  const threads = commentThreads(list.filter((x) => x.id !== 'c2'), 'newest');
  assert.deepEqual(threads.map((t) => t.comment.id), ['team-2', 'c3', 'c1', 'team-1']);
});

test('only the admin gets Reply as app team, and not on App team replies or their own comments', () => {
  assert.equal(canReplyAsAppTeam(true, list[0]), true);
  assert.equal(canReplyAsAppTeam(false, list[0]), false);
  assert.equal(canReplyAsAppTeam(true, list[3]), false);
  assert.equal(canReplyAsAppTeam(true, c('mine-1', 0, 0, { mine: true })), false);
});

test('an App team reply carries the badge flag, the comment it answers, and the trimmed words', () => {
  assert.equal(appTeamDraft(list[0]), '@user-c1#0001 ');
  const reply = appTeamReply(list[0], '  Thanks, fixed.  ', 'TheBigOso#7777', 'mine-1');
  assert.deepEqual(reply, { id: 'mine-1', author: 'TheBigOso#7777', text: 'Thanks, fixed.', minutesAgo: 0, likes: 0, mine: true, appTeam: true, replyTo: 'c1' });
  assert.equal(appTeamReply(list[0], '   ', 'TheBigOso#7777', 'mine-2'), null);
});

test('the posted line names the commenter who is told about the reply', () => {
  assert.equal(appTeamPostedText(list[0]), 'Posted as the app team. user-c1#0001 gets a notice about your reply.');
});
