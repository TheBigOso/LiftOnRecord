/// <reference types="node" />
/**
 * Node unit test for Home's layout rules (GYM-254): home-layout.ts. Run with scripts/check-home-layout.py, which
 * compiles it to plain JavaScript and runs it with `node --test` 10 times. Each case also loops 10 times (GYM-100).
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  hasSavedWorkouts,
  homeLayout,
  hasMore,
  homeListLimit,
  leaderGlance,
  leaderGlanceTop,
  movedForUnits,
  recentLine,
  savedLine,
  savedOnHomeLimit,
  savedOnHomeRows,
  statsGlanceDays,
  shownRows,
  twoColumnsFrom,
} from './home-layout';

const REPS = 10;

function workout(id: string, exercises: number, groups: string[]) {
  return {
    id,
    name: id,
    groups,
    savedOn: '2026-12-01',
    units: 'lb' as const,
    exercises: Array.from({ length: exercises }, (_, i) => ({ id: `${id}-${i}`, sets: [] })),
  };
}

test('GYM-344: the line under a recent workout', () => {
  const exercise = (done: boolean) => ({ sets: [{ done }] });
  assert.equal(recentLine('Yesterday', { typedName: 'Push day', groups: ['Chest', 'Shoulders'], exercises: [exercise(true), exercise(true)] }), 'Yesterday · Chest, Shoulders · 2 exercises');
  assert.equal(recentLine('Today', { groups: ['Chest'], exercises: [exercise(true), exercise(false)] }), 'Today · 1 exercise', 'no name: the groups are the title; an unchecked exercise is not counted');
});

test('phone: one column, never side by side', () => {
  for (let i = 0; i < REPS; i++) {
    for (const width of [0, 358, 640, 1400]) {
      assert.deepEqual(homeLayout('phone', width), { twoColumns: false });
    }
  }
});

test('tablet and computer use the width: two columns from 640 (GYM-328)', () => {
  for (let i = 0; i < REPS; i++) {
    for (const size of ['tablet', 'desktop'] as const) {
      assert.deepEqual(homeLayout(size, 0), { twoColumns: false });
      assert.deepEqual(homeLayout(size, twoColumnsFrom - 1), { twoColumns: false });
      assert.deepEqual(homeLayout(size, twoColumnsFrom), { twoColumns: true });
    }
    // The sizes the proof pictures take: tablet 820 (content 684) and desktop 1440 (content 1128).
    assert.deepEqual(homeLayout('tablet', 684), { twoColumns: true });
    assert.deepEqual(homeLayout('desktop', 1128), { twoColumns: true });
  }
});

test('each Home list shows three rows, and See all only when it holds more (GYM-305)', () => {
  for (let i = 0; i < REPS; i++) {
    const rows = ['a', 'b', 'c', 'd', 'e'];
    assert.equal(homeListLimit, 3);
    assert.deepEqual(shownRows(rows, false), ['a', 'b', 'c']);
    assert.deepEqual(shownRows(rows, true), rows);
    assert.deepEqual(shownRows(rows.slice(0, 2), false), ['a', 'b']);
    assert.deepEqual(shownRows([], false), []);
    assert.equal(hasMore(0), false);
    assert.equal(hasMore(3), false);
    assert.equal(hasMore(4), true);
  }
});

test('Saved workouts on Home: AI coach first, at most three rows', () => {
  for (let i = 0; i < REPS; i++) {
    const coach = workout('coach', 4, ['Chest']);
    const saved = [workout('a', 3, ['Back']), workout('b', 2, ['Legs']), workout('c', 1, ['Arms'])];
    assert.equal(savedOnHomeLimit, 3);
    assert.deepEqual(savedOnHomeRows({ saved, coachWorkout: coach }).map((w) => w.id), ['coach', 'a', 'b']);
    assert.deepEqual(savedOnHomeRows({ saved, coachWorkout: null }).map((w) => w.id), ['a', 'b', 'c']);
    assert.deepEqual(savedOnHomeRows({ saved: saved.slice(0, 1), coachWorkout: null }).map((w) => w.id), ['a']);
    assert.deepEqual(savedOnHomeRows({ saved: [], coachWorkout: null }), []);
    assert.equal(hasSavedWorkouts({ saved: [], coachWorkout: null }), false);
    assert.equal(hasSavedWorkouts({ saved: [], coachWorkout: coach }), true);
    assert.equal(hasSavedWorkouts({ saved, coachWorkout: null }), true);
  }
});

test('a saved row says its exercise count and groups', () => {
  for (let i = 0; i < REPS; i++) {
    assert.equal(savedLine(workout('x', 3, ['Back', 'Legs', 'Glutes'])), '3 exercises: Back, Legs, Glutes');
    assert.equal(savedLine(workout('y', 1, ['Chest'])), '1 exercise: Chest');
  }
});

test('the small Leaderboards block: your own row and the top three (GYM-304)', () => {
  for (let i = 0; i < REPS; i++) {
    const rows = [5, 1, 4, 2, 3].map((rank) => ({ rank, id: `r${rank}`, isMe: rank === 4 }));
    const glance = leaderGlance(rows);
    assert.equal(statsGlanceDays, 7);
    assert.equal(leaderGlanceTop, 3);
    assert.deepEqual(glance.top.map((row) => row.rank), [1, 2, 3]);
    assert.equal(glance.mine?.rank, 4);
    assert.equal(glance.count, 5);
    // In the top three: listed once, and still named as your own row.
    const first = leaderGlance(rows.map((row) => ({ ...row, isMe: row.rank === 1 })));
    assert.equal(first.mine?.rank, 1);
    assert.deepEqual(first.top.map((row) => row.isMe), [true, false, false]);
    // Not ranked, a short board and an empty board.
    assert.equal(leaderGlance(rows.map((row) => ({ ...row, isMe: false }))).mine, null);
    assert.deepEqual(leaderGlance(rows.slice(0, 2)).top.map((row) => row.rank), [1, 5]);
    assert.deepEqual(leaderGlance([]), { mine: null, top: [], count: 0 });
    // The list given is not reordered.
    assert.deepEqual(rows.map((row) => row.rank), [5, 1, 4, 2, 3]);
  }
});

test('leaderboard weight moved in the person\'s unit', () => {
  for (let i = 0; i < REPS; i++) {
    assert.equal(movedForUnits(22046, 'lb'), 22046);
    assert.equal(movedForUnits(22046, 'kg'), 10000);
    assert.equal(movedForUnits(0, 'kg'), 0);
  }
});
