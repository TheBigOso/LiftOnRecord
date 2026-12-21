/// <reference types="node" />
/**
 * Node unit test for src/auth/wrong-login.ts (GYM-108): one message for a wrong email or a wrong password, the email
 * kept and the password box cleared. Run with scripts/check-auth-server.py, which compiles every src/auth/*.test.ts
 * and runs it with `node --test`.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { authErrorMessage, authMessages } from './server';
import { afterRefusedSignIn, isWrongLogin, messageAfterTyping, standInWrongLogin, WRONG_LOGIN } from './wrong-login';

test('the one message reads "Email or password is not right." and matches the server adapter', () => {
  assert.equal(WRONG_LOGIN, 'Email or password is not right.');
  assert.equal(authMessages.wrongLogin, WRONG_LOGIN);
});

test('a wrong password, an email with no account and both wrong: email kept, password cleared, same message', () => {
  // Every function 10 times (GYM-100).
  for (let run = 0; run < 10; run++) {
    const cases = [
      { email: 'pat@example.com', password: 'not my password 1!', answer: { message: authErrorMessage({ code: 'invalid_credentials', message: 'Invalid login credentials' }), code: 'invalid_credentials' } },
      { email: 'nobody@example.com', password: 'any password 1!', answer: { message: authErrorMessage({ message: 'Invalid login credentials' }), code: 'invalid_credentials' } },
      { email: 'nobody@example.com', password: 'wrong too', answer: { message: 'Invalid login credentials', code: 'user_not_found' } },
      { email: 'pat@example.com', password: 'x', answer: standInWrongLogin },
    ];
    const results = cases.map((c) => afterRefusedSignIn({ email: c.email, password: c.password }, c.answer));
    results.forEach((r, i) => {
      assert.equal(r.email, cases[i].email, 'the email stays in its box');
      assert.equal(r.password, '', 'the password box is cleared');
      assert.equal(r.message, WRONG_LOGIN);
    });
    // Nothing tells the cases apart.
    assert.equal(new Set(results.map((r) => r.message)).size, 1);
  }
});

test('an email typed with capital letters, a space at the end or a very long password: the same result', () => {
  const long = 'p'.repeat(5000);
  for (const email of ['PAT@Example.com', 'pat@example.com ']) {
    assert.deepEqual(afterRefusedSignIn({ email, password: long }, standInWrongLogin), { email, password: '', message: WRONG_LOGIN });
  }
});

test('other refusals keep both boxes and their own message', () => {
  const offline = afterRefusedSignIn({ email: 'pat@example.com', password: 'mine 1!' }, { message: authMessages.offline, code: 'offline' });
  assert.deepEqual(offline, { email: 'pat@example.com', password: 'mine 1!', message: authMessages.offline });
  const tooMany = afterRefusedSignIn({ email: 'pat@example.com', password: 'mine 1!' }, { message: authMessages.tooMany, code: 'over_request_rate_limit' });
  assert.equal(tooMany.password, 'mine 1!');
  assert.equal(isWrongLogin({ message: authMessages.generic }), false);
  assert.equal(isWrongLogin({ message: 'anything', code: 'invalid_credentials' }), true);
});

test('typing again clears the wrong email or password message and leaves other messages', () => {
  assert.equal(messageAfterTyping({ text: WRONG_LOGIN, problem: true }), null);
  const other = { text: 'Check your email for a sign-in link.', problem: false };
  assert.equal(messageAfterTyping(other), other);
  assert.equal(messageAfterTyping(null), null);
});
