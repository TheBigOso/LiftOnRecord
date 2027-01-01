import assert from 'node:assert/strict';
import { test } from 'node:test';

import { readAccepted, termsAnswer } from './accepted-rules';

const at = '2027-01-01T00:00:00.000Z';

test('never agreed, or a copy that cannot be read: ask', () => {
  for (const text of [undefined, '', 'nonsense', 'null', '{}', '{"version":"1","at":""}', '{"version":1}']) {
    assert.equal(termsAnswer(readAccepted(text), 1), 'new', String(text));
  }
});

test('agreed to this version: not asked', () => {
  assert.equal(termsAnswer(readAccepted(JSON.stringify({ version: 1, at })), 1), 'accepted');
});

test('agreed to an older version: asked again', () => {
  assert.equal(termsAnswer(readAccepted(JSON.stringify({ version: 1, at })), 2), 'changed');
});

test('a newer version than this build knows (the app was put back to an older one): not asked', () => {
  assert.equal(termsAnswer(readAccepted(JSON.stringify({ version: 3, at })), 2), 'accepted');
});
