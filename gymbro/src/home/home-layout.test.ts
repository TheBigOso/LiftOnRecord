/// <reference types="node" />
/**
 * Node unit test for Home's layout rules (GYM-254): home-layout.ts. Run with scripts/check-home-layout.py, which
 * compiles it to plain JavaScript and runs it with `node --test` 10 times. Each case also loops 10 times (GYM-100).
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  besideTilesFrom,
  hasSavedWorkouts,
  homeLayout,
  homeSections,
  savedLine,
  savedOnHomeLimit,
  savedOnHomeRows,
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

test('phone: one column, never side by side', () => {
  for (let i = 0; i < REPS; i++) {
    for (const width of [0, 358, 640, 1400]) {
      assert.deepEqual(homeLayout('phone', width), { twoColumns: false, besideTiles: false });
    }
  }
});

test('tablet and computer use the width: two columns from 640, three from 1100', () => {
  for (let i = 0; i < REPS; i++) {
    for (const size of ['tablet', 'desktop'] as const) {
      assert.deepEqual(homeLayout(size, 0), { twoColumns: false, besideTiles: false });
      assert.deepEqual(homeLayout(size, twoColumnsFrom - 1), { twoColumns: false, besideTiles: false });
      assert.deepEqual(homeLayout(size, twoColumnsFrom), { twoColumns: true, besideTiles: false });
      assert.deepEqual(homeLayout(size, besideTilesFrom - 1), { twoColumns: true, besideTiles: false });
      assert.deepEqual(homeLayout(size, besideTilesFrom), { twoColumns: true, besideTiles: true });
    }
    // The sizes the App proof check takes: tablet 1024 (content 960) and desktop 1440 (content past 1100).
    assert.equal(homeLayout('tablet', 960).besideTiles, false);
    assert.equal(homeLayout('desktop', 1376).besideTiles, true);
  }
});

test('a brand new person gets the first workout card, and keeps what they starred or saved', () => {
  for (let i = 0; i < REPS; i++) {
    assert.deepEqual(homeSections(0, 0, false), { isNew: true, showFavorites: false, showSaved: false });
    assert.deepEqual(homeSections(0, 2, false), { isNew: true, showFavorites: true, showSaved: false });
    assert.deepEqual(homeSections(0, 0, true), { isNew: true, showFavorites: false, showSaved: true });
    // Someone with history always sees Favorites and Saved workouts (each with its own empty line).
    assert.deepEqual(homeSections(1, 0, false), { isNew: false, showFavorites: true, showSaved: true });
    assert.deepEqual(homeSections(30, 5, true), { isNew: false, showFavorites: true, showSaved: true });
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
