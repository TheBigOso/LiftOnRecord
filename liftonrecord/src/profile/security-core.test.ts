/// <reference types="node" />
/**
 * Node unit test for profile/security-core.ts (GYM-03.9): the two-factor card's rules. Run with
 * scripts/check-profile-server.py, which compiles it to plain JavaScript and runs it with `node --test`.
 * Nothing here talks to a server: the card is a stand-in.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  STAND_IN_KEY,
  canTurnOff,
  cancelPhone,
  cancelSetup,
  cleanCode,
  codeOk,
  confirmPhone,
  groupKey,
  messages,
  phoneEnding,
  phoneOk,
  removePhone,
  sendPhoneCode,
  startSetup,
  startingSecurity,
  statusLine,
  turnOff,
  verifySetup,
  type Security,
} from './security-core';

const on = (): Security => verifySetup(startSetup(startingSecurity), '123456').state;

test('a code keeps only its digits, at most 6', () => {
  assert.equal(cleanCode('12 34 56'), '123456');
  assert.equal(cleanCode('1a2b3c4d5e6f7'), '123456');
  assert.equal(cleanCode(''), '');
  assert.equal(codeOk('123456'), true);
  assert.equal(codeOk('12345'), false);
  assert.equal(codeOk('1234567'), false);
  assert.equal(codeOk('12345a'), false);
});

test('the card starts off, and Turn on starts setup with a new QR code each time', () => {
  assert.equal(startingSecurity.twoFactor, 'off');
  assert.equal(statusLine(startingSecurity), 'Two-factor sign-in is off.');
  const first = startSetup(startingSecurity);
  assert.equal(first.twoFactor, 'setting-up');
  assert.equal(statusLine(first), 'Two-factor sign-in is being set up.');
  const again = startSetup(cancelSetup(first));
  assert.notEqual(again.setupVersion, first.setupVersion);
});

test('Cancel during setup leaves two-factor off', () => {
  const state = cancelSetup(startSetup(startingSecurity));
  assert.equal(state.twoFactor, 'off');
});

test('setup takes a 6 digit code and refuses anything else', () => {
  const setup = startSetup(startingSecurity);
  for (const bad of ['', '123', '12345', 'abcdef']) {
    const answer = verifySetup(setup, bad);
    assert.equal(answer.ok, false);
    assert.equal(answer.message, messages.badCode);
    assert.equal(answer.state.twoFactor, 'setting-up');
  }
  const good = verifySetup(setup, '654321');
  assert.equal(good.ok, true);
  assert.equal(good.state.twoFactor, 'on');
  assert.equal(good.message, messages.turnedOn);
  assert.equal(statusLine(good.state), 'Two-factor sign-in is on.');
});

test('a code is not checked unless setup is under way', () => {
  const answer = verifySetup(startingSecurity, '123456');
  assert.equal(answer.ok, false);
  assert.equal(answer.state.twoFactor, 'off');
});

test('the owner and developers cannot turn two-factor off; other accounts can, and lose the backup phone', () => {
  assert.equal(canTurnOff(true), false);
  assert.equal(canTurnOff(false), true);
  const withPhone = confirmPhone(sendPhoneCode(on(), '+1 775 555 0123').state, '111111').state;
  const kept = turnOff(withPhone, true);
  assert.equal(kept.state.twoFactor, 'on');
  assert.equal(kept.state.phone, '+1 775 555 0123');
  assert.equal(kept.message, messages.mustStayOn);
  const off = turnOff(withPhone, false);
  assert.equal(off.state.twoFactor, 'off');
  assert.equal(off.state.phone, null);
  assert.equal(off.message, messages.turnedOff);
});

test('a phone number needs 10 to 15 digits and only phone characters', () => {
  for (const good of ['+1 775 555 0123', '(775) 555-0123', '775.555.0123', '+44 20 7946 0958']) assert.equal(phoneOk(good), true, good);
  for (const bad of ['', '555 0123', '775 555 01x3', '+1 775 555 0123 4567 89', 'call me', '++1 775 555 0123']) assert.equal(phoneOk(bad), false, bad);
  assert.equal(phoneEnding('+1 (775) 555-0123'), '0123');
});

test('a backup phone needs two-factor on, a good number and then the texted code', () => {
  assert.equal(sendPhoneCode(startingSecurity, '+1 775 555 0123').ok, false);
  const bad = sendPhoneCode(on(), '555');
  assert.equal(bad.ok, false);
  assert.equal(bad.message, messages.badPhone);
  const sent = sendPhoneCode(on(), ' +1 775 555 0123 ');
  assert.equal(sent.ok, true);
  assert.equal(sent.state.pendingPhone, '+1 775 555 0123');
  assert.equal(sent.state.phone, null);
  assert.match(sent.message, /ending in 0123/);
  assert.match(sent.message, /Stand-in/);
  const wrong = confirmPhone(sent.state, '12');
  assert.equal(wrong.ok, false);
  assert.equal(wrong.message, messages.badPhoneCode);
  const saved = confirmPhone(sent.state, '222222');
  assert.equal(saved.ok, true);
  assert.equal(saved.state.phone, '+1 775 555 0123');
  assert.equal(saved.state.pendingPhone, null);
  assert.match(saved.message, /ending in 0123/);
});

test('Cancel and Remove on the backup phone', () => {
  const sent = sendPhoneCode(on(), '7755550123').state;
  assert.equal(cancelPhone(sent).pendingPhone, null);
  assert.equal(confirmPhone(cancelPhone(sent), '123456').ok, false);
  const saved = confirmPhone(sent, '123456').state;
  const removed = removePhone(saved);
  assert.equal(removed.state.phone, null);
  assert.equal(removed.state.twoFactor, 'on');
  assert.equal(removed.message, messages.phoneRemoved);
});

test('the stand-in key is made up, valid authenticator letters, shown in groups of 4', () => {
  assert.match(STAND_IN_KEY, /^[A-Z2-7]{16}$/);
  assert.equal(groupKey(STAND_IN_KEY), 'GYMB ROST ANDI NKEY');
});
