/// <reference types="node" />
/**
 * Node unit test for workout/youtube.ts (GYM-56.1, GYM-56.2, GYM-40.5): every listed video id comes from the
 * project's sources, each exercise's videos are its own, two channels per exercise, the thumbnail and embed
 * addresses. Run with scripts/check-youtube.py (10 times, GYM-100).
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import { channelCount, embedUrl, exercisesWithVideos, isVideoId, needsSecondVideo, noConnectionMessage, thumbnailUrl, videosFor, watchUrl } from './youtube';

const repo = path.resolve(process.env.GYM_APP ?? '.', '..');

/** The eight GYM-56 test video ids, exactly as issue #446 and frontend-tickets.md list them. */
const gym56Ids: Record<string, string[]> = {
  'close-grip-dumbbell-press': ['zZX5AGyg3VQ', 'hUZ85OKtuDQ'],
  'dumbbell-floor-fly': ['Z2plyYaToHQ', 'fUWA_KAXKyQ'],
  'dumbbell-gorilla-row': ['sIfC9QsjHys', 'B1AUuOzWG5U'],
  'dumbbell-pendlay-row': ['SePa6ADv1gM', 'fFdEw3f6WaA'],
};

test('the four GYM-56 test exercises show their two test videos, from two different channels', () => {
  for (const [exercise, ids] of Object.entries(gym56Ids)) {
    const list = videosFor(exercise);
    assert.deepEqual(list.map((v) => v.id), ids, exercise);
    assert.equal(channelCount(list), 2, exercise);
    assert.equal(needsSecondVideo(list), false, exercise);
  }
});

test('every listed id is written in the GYM-56 ticket or in that exercise\'s docs/exercises videos.md (no made-up ids)', () => {
  const tickets = fs.readFileSync(path.join(repo, 'frontend-tickets.md'), 'utf8');
  for (const exercise of exercisesWithVideos()) {
    const docFile = path.join(repo, 'docs', 'exercises', exercise, 'videos.md');
    const doc = fs.existsSync(docFile) ? fs.readFileSync(docFile, 'utf8') : '';
    for (const video of videosFor(exercise)) {
      const inDoc = doc.includes(`watch?v=${video.id}`);
      const inTicket = gym56Ids[exercise]?.includes(video.id) && tickets.includes(`(${video.id})`);
      assert.ok(inDoc || inTicket, `${exercise}: ${video.id} is not in the sources`);
      assert.equal(video.source, inDoc ? `docs/exercises/${exercise}/videos.md` : 'GYM-56 (issue #446)');
      if (inDoc) {
        // The row's rating must be a match or a variation; "unsure" rows are never shown (GYM-40).
        const row = doc.split('\n').find((line) => line.includes(`watch?v=${video.id}`)) ?? '';
        assert.doesNotMatch(row, /\|\s*unsure\s*\|/, `${exercise}: ${video.id} is rated unsure`);
        assert.equal(video.rating, /\|\s*match[^|]*\|/.test(row) ? 'match' : 'variation', `${exercise}: ${video.id} rating`);
      }
      assert.equal(video.watched, false, 'no person has watched them yet (GYM-56.4)');
    }
  }
});

test('the videos belong to the exercise: switching exercise gives different videos, an unknown one gives none', () => {
  const a = videosFor('close-grip-dumbbell-press').map((v) => v.id);
  const b = videosFor('dumbbell-floor-fly').map((v) => v.id);
  assert.equal(a.filter((id) => b.includes(id)).length, 0);
  assert.deepEqual(videosFor('not-an-exercise'), []);
  assert.deepEqual(videosFor(''), []);
});

test('no video id is listed twice anywhere, and every id is well formed', () => {
  const seen = new Set<string>();
  for (const exercise of exercisesWithVideos()) {
    for (const video of videosFor(exercise)) {
      assert.ok(isVideoId(video.id), video.id);
      assert.ok(!seen.has(video.id), `${video.id} twice`);
      seen.add(video.id);
    }
  }
  assert.equal(isVideoId('zZX5AGyg3VQ'), true);
  assert.equal(isVideoId('short'), false);
  assert.equal(isVideoId('zZX5AGyg3VQ"><x'), false);
});

test('two different channels per exercise, or the exercise is on the "needs a second video" list', () => {
  const needing = exercisesWithVideos().filter((exercise) => needsSecondVideo(videosFor(exercise)));
  assert.deepEqual(needing, ['three-quarter-sit-up']);
  for (const exercise of exercisesWithVideos()) {
    const list = videosFor(exercise);
    if (list.length >= 2) assert.notEqual(list[0].channel, list[1].channel, `${exercise}: the large card and the first list card are the same channel`);
  }
  assert.equal(channelCount([]), 0);
  assert.equal(needsSecondVideo([]), false);
});

test('thumbnail, embedded player and watch addresses use the video id', () => {
  assert.equal(thumbnailUrl('zZX5AGyg3VQ'), 'https://i.ytimg.com/vi/zZX5AGyg3VQ/hqdefault.jpg');
  const embed = new URL(embedUrl('zZX5AGyg3VQ'));
  assert.equal(embed.origin, 'https://www.youtube-nocookie.com');
  assert.equal(embed.pathname, '/embed/zZX5AGyg3VQ');
  assert.equal(embed.searchParams.get('playsinline'), '1');
  assert.equal(embed.searchParams.get('autoplay'), '1');
  assert.equal(watchUrl('zZX5AGyg3VQ'), 'https://www.youtube.com/watch?v=zZX5AGyg3VQ');
});

test('the no-signal copy is the decided wording', () => {
  assert.equal(noConnectionMessage, 'No connection. The video will play when you are back online.');
});

test('the embed uses the review start time only when it is a positive integer', () => {
  const id = 'tuwHzzPdaGc';
  assert.equal(new URL(embedUrl(id, 20)).searchParams.get('start'), '20');
  for (const invalid of [undefined, 0, -20, 0.5, NaN, Infinity]) {
    assert.equal(new URL(embedUrl(id, invalid)).searchParams.has('start'), false);
  }
});

test('box jump scores, timestamps and human review stay separate', () => {
  const sheet = fs.readFileSync(path.join(repo, 'docs', 'video-verification.csv'), 'utf8').split('\n');
  for (const slug of ['one-to-two-jump-box', 'two-to-one-jump-box']) {
    for (const video of videosFor(slug)) {
      const row = sheet.find((line) => line.includes('watch?v=' + video.id));
      assert.ok(row);
      assert.ok(video.matchScore && video.matchScore >= 1 && video.matchScore <= 5);
      assert.equal(row.split(',')[2], String(video.matchScore));
      assert.equal(row.split(',')[3], video.matchScore === 5 ? 'Yes' : 'No');
      assert.equal(video.watched, false);
      const start = new URL(embedUrl(video.id, video.startSeconds)).searchParams.get('start');
      assert.equal(Number(start), video.startSeconds);
      assert.equal(row.includes('&t=' + video.startSeconds + 's'), !!video.startSeconds);
    }
  }
  assert.ok(!videosFor('one-to-two-jump-box').some((v) => v.id === 'RVnOWNJ_mPo'));
  assert.equal(videosFor('dumbbell-floor-fly')[0].matchScore, undefined);
});
