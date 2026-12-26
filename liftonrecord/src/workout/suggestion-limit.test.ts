/// <reference types="node" />
/**
 * Node unit test for workout/suggestion-limit.ts (GYM-16.2): the suggestion box allows one suggestion per kind per
 * exercise per day, needs a kind and details, and keeps details to 1,000 characters. Run with
 * scripts/check-stats-server.py.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { categoryFor, checkSuggestion, sentToday, suggestionKinds, type SentSuggestion } from './suggestion-limit';

const day = 20433;
const sent: SentSuggestion[] = [{ exerciseId: 'bench', kind: 'Wrong name', day }];

test('every kind has the category key the server table uses', () => {
  assert.deepEqual(
    suggestionKinds.map((k) => categoryFor(k.label)),
    ['wrong_name', 'wrong_movement', 'wrong_muscles', 'animation_glitch', 'other']
  );
  assert.equal(categoryFor('Not a kind'), null);
});

test('the first suggestion of a kind for an exercise today is allowed', () => {
  const answer = checkSuggestion([], { exerciseId: 'bench', kind: 'Wrong name', details: '  The name is off.  ', day });
  assert.deepEqual(answer, { ok: true, category: 'wrong_name', details: 'The name is off.' });
});

test('the same kind for the same exercise on the same day is refused with a friendly message', () => {
  const answer = checkSuggestion(sent, { exerciseId: 'bench', kind: 'Wrong name', details: 'Again', day });
  assert.equal(answer.ok, false);
  assert.match(!answer.ok ? answer.message : '', /already sent a "Wrong name" suggestion for this exercise today/);
  assert.match(!answer.ok ? answer.message : '', /another one tomorrow/);
});

test('a different kind, a different exercise or the next day is allowed', () => {
  assert.equal(checkSuggestion(sent, { exerciseId: 'bench', kind: 'Animation glitch', details: 'x', day }).ok, true);
  assert.equal(checkSuggestion(sent, { exerciseId: 'squat', kind: 'Wrong name', details: 'x', day }).ok, true);
  assert.equal(checkSuggestion(sent, { exerciseId: 'bench', kind: 'Wrong name', details: 'x', day: day + 1 }).ok, true);
});

test('suggestions saved before this rule (no exercise id or day) never block a new one', () => {
  const old: SentSuggestion[] = [{}, { kind: 'Wrong name' }];
  assert.equal(sentToday(old, 'bench', 'Wrong name', day), false);
});

test('a kind must be picked and details must be written', () => {
  const noKind = checkSuggestion([], { exerciseId: 'bench', kind: '', details: 'x', day });
  assert.deepEqual(noKind, { ok: false, message: "Pick what's wrong first." });
  const noDetails = checkSuggestion([], { exerciseId: 'bench', kind: 'Other', details: '   ', day });
  assert.deepEqual(noDetails, { ok: false, message: 'Say what should change first.' });
});

test('details are kept to 1,000 characters', () => {
  const answer = checkSuggestion([], { exerciseId: 'bench', kind: 'Other', details: 'a'.repeat(1200), day });
  assert.equal(answer.ok && answer.details.length, 1000);
});
