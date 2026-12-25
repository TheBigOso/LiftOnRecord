/// <reference types="node" />
/**
 * Node unit test for src/auth/link-wait.ts (GYM-107): the 20 second wait between two sign-in links to one email.
 * Run with scripts/check-auth-server.py, which compiles every src/auth/*.test.ts and runs it with `node --test`.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  addressKey,
  LINK_WAIT_SECONDS,
  linkSecondsLeft,
  linkWaitLabel,
  linkWaitMessage,
  noteLinkSent,
  serverWaitSeconds,
  type LinkWaits,
} from './link-wait';

const t0 = 1_800_000_000_000;
const s = (seconds: number) => t0 + seconds * 1000;

test('the wait is 20 seconds (Ryan, 2026-12-05)', () => {
  assert.equal(LINK_WAIT_SECONDS, 20);
});

test('pressing again at 5, 10 and 19 seconds waits; at 20 and 21 seconds a fresh link may go', () => {
  // Every function 10 times (GYM-100).
  for (let run = 0; run < 10; run++) {
    const waits: LinkWaits = new Map();
    assert.equal(linkSecondsLeft(waits, 'me@example.com', t0), 0, 'nothing sent yet');
    noteLinkSent(waits, 'me@example.com', t0);
    assert.equal(linkSecondsLeft(waits, 'me@example.com', t0), 20);
    assert.equal(linkSecondsLeft(waits, 'me@example.com', s(5)), 15);
    assert.equal(linkSecondsLeft(waits, 'me@example.com', s(10)), 10);
    assert.equal(linkSecondsLeft(waits, 'me@example.com', s(19)), 1);
    assert.equal(linkSecondsLeft(waits, 'me@example.com', s(19.5)), 1, 'part of a second still counts as one');
    assert.equal(linkSecondsLeft(waits, 'me@example.com', s(20)), 0);
    assert.equal(linkSecondsLeft(waits, 'me@example.com', s(21)), 0);
    // The second link starts a new 20 second wait.
    noteLinkSent(waits, 'me@example.com', s(21));
    assert.equal(linkSecondsLeft(waits, 'me@example.com', s(22)), 19);
    assert.equal(linkSecondsLeft(waits, 'me@example.com', s(41)), 0);
  }
});

test('the wait is per address: another email goes at once; capital letters and spaces are the same address', () => {
  const waits: LinkWaits = new Map();
  noteLinkSent(waits, 'me@example.com', t0);
  assert.equal(linkSecondsLeft(waits, 'other@example.com', s(3)), 0);
  assert.equal(linkSecondsLeft(waits, 'Me@Example.COM', s(3)), 17);
  assert.equal(linkSecondsLeft(waits, '  me@example.com ', s(3)), 17);
  assert.equal(addressKey(' Me@Example.com '), 'me@example.com');
});

test('a server refusal with its own seconds sets the wait to those seconds, never shorter than a wait already running', () => {
  const waits: LinkWaits = new Map();
  noteLinkSent(waits, 'me@example.com', t0, 8);
  assert.equal(linkSecondsLeft(waits, 'me@example.com', s(1)), 7);
  noteLinkSent(waits, 'me@example.com', s(1), 3);
  assert.equal(linkSecondsLeft(waits, 'me@example.com', s(1)), 7, 'the longer wait stays');
});

test('the sign-in link and the resend share one wait per address (GYM-316, GYM-317)', () => {
  // Every function 10 times (GYM-100).
  for (let run = 0; run < 10; run++) {
    const waits: LinkWaits = new Map();
    // The email link goes out on the Sign in form.
    noteLinkSent(waits, 'me@example.com', t0);
    // "Send the confirmation again", on Sign in or on Check your email, reads the same wait for that address.
    assert.equal(linkSecondsLeft(waits, 'me@example.com', s(5)), 15, 'the resend can skip the email link wait');
    assert.equal(linkWaitLabel(linkSecondsLeft(waits, 'me@example.com', s(5))), 'Send again in 15 seconds');
    // Pressing the resend a second time inside the wait sends nothing and does not stretch the wait.
    assert.equal(linkSecondsLeft(waits, 'me@example.com', s(6)), 14);
    assert.equal(linkSecondsLeft(waits, 'me@example.com', s(20)), 0);
    // Once it is over, the resend sends and starts a fresh 20 seconds for both buttons.
    noteLinkSent(waits, 'me@example.com', s(20));
    assert.equal(linkSecondsLeft(waits, 'me@example.com', s(21)), 19);
    // Check your email names one address; another address is not held back by it.
    assert.equal(linkSecondsLeft(waits, 'someone.else@example.com', s(21)), 0);
  }
});

test('the button and message words', () => {
  assert.equal(linkWaitLabel(15), 'Send again in 15 seconds');
  assert.equal(linkWaitLabel(1), 'Send again in 1 second');
  assert.equal(linkWaitMessage(17), 'Wait 17 seconds, then ask for another link.');
  assert.equal(linkWaitMessage(1), 'Wait 1 second, then ask for another link.');
});

test("the seconds in Supabase's refusal are read; other messages have none", () => {
  assert.equal(serverWaitSeconds('For security purposes, you can only request this after 17 seconds.'), 17);
  assert.equal(serverWaitSeconds('For security purposes, you can only request this after 1 second.'), 1);
  assert.equal(serverWaitSeconds('email rate limit exceeded'), null);
  assert.equal(serverWaitSeconds(''), null);
  assert.equal(serverWaitSeconds(undefined), null);
});
