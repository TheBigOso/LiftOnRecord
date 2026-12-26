/**
 * The sign-in switch (GYM-97, GYM-256): sign-in alone must not wake the other fifteen server areas.
 *
 * Run from liftonrecord/ through scripts/check-sign-in-switch.py, or with the whole unit test set.
 */

import assert from 'node:assert/strict';
import test from 'node:test';

import { forceServerSwitch, isServerOn, serverConfig } from './switch';
import { forceSignInSwitch, signInOnly, signInOnlyAsked, signInServerOn } from './sign-in-switch';

const URL_NAME = 'EXPO_PUBLIC_SUPABASE_URL';
const KEY_NAME = 'EXPO_PUBLIC_SUPABASE_ANON_KEY';

function clear() {
  forceServerSwitch(undefined);
  forceSignInSwitch(undefined);
  delete process.env.EXPO_PUBLIC_USE_SERVER;
  delete process.env.EXPO_PUBLIC_USE_SERVER_AUTH;
  delete process.env[URL_NAME];
  delete process.env[KEY_NAME];
}

function fillConfig() {
  process.env[URL_NAME] = 'https://example.supabase.co';
  process.env[KEY_NAME] = 'test-publishable-key';
}

test('both switches off: nothing is on', () => {
  clear();
  fillConfig();
  assert.equal(isServerOn(), false);
  assert.equal(signInOnlyAsked(), false);
  assert.equal(signInServerOn(), false);
  assert.equal(signInOnly(), false);
  clear();
});

test('the sign-in switch alone turns sign-in on and leaves isServerOn false', () => {
  clear();
  fillConfig();
  process.env.EXPO_PUBLIC_USE_SERVER_AUTH = '1';
  assert.equal(signInOnlyAsked(), true, 'sign-in was asked for');
  assert.equal(signInServerOn(), true, 'sign-in talks to the server');
  assert.equal(signInOnly(), true, 'and only sign-in does');
  // This is the whole point of the narrow switch: every other area asks isServerOn() and nothing else.
  assert.equal(isServerOn(), false, 'the other fifteen areas stay on their stand-ins');
  clear();
});

test('a half-filled .env leaves the sign-in switch off, the way it leaves the server switch off', () => {
  clear();
  process.env.EXPO_PUBLIC_USE_SERVER_AUTH = '1';
  assert.equal(serverConfig(), null, 'no address and no key');
  assert.equal(signInOnlyAsked(), false, 'nothing is sent half configured');
  assert.equal(signInServerOn(), false);

  process.env[URL_NAME] = 'https://example.supabase.co';
  assert.equal(signInOnlyAsked(), false, 'the address alone is not enough');
  process.env[KEY_NAME] = 'test-publishable-key';
  assert.equal(signInOnlyAsked(), true, 'on only with the switch, the address and the key');
  clear();
});

test('EXPO_PUBLIC_USE_SERVER keeps working exactly as before, and includes sign-in', () => {
  clear();
  fillConfig();
  process.env.EXPO_PUBLIC_USE_SERVER = '1';
  assert.equal(isServerOn(), true, 'the whole server switch is unchanged');
  assert.equal(signInServerOn(), true, 'sign-in is on with it');
  assert.equal(signInOnly(), false, 'but not alone: the other areas are on too');
  clear();
});

test('both switches on is the whole server, not a different thing', () => {
  clear();
  fillConfig();
  process.env.EXPO_PUBLIC_USE_SERVER = '1';
  process.env.EXPO_PUBLIC_USE_SERVER_AUTH = '1';
  assert.equal(isServerOn(), true);
  assert.equal(signInServerOn(), true);
  assert.equal(signInOnly(), false);
  clear();
});

test('a value other than 1 does not turn the sign-in switch on', () => {
  clear();
  fillConfig();
  for (const value of ['', '0', 'true', 'yes', 'on']) {
    process.env.EXPO_PUBLIC_USE_SERVER_AUTH = value;
    assert.equal(signInOnlyAsked(), false, `"${value}" must not turn it on`);
  }
  clear();
});

test('tests can force either switch and put it back', () => {
  clear();
  fillConfig();
  forceSignInSwitch(true);
  assert.equal(signInServerOn(), true);
  assert.equal(isServerOn(), false, 'forcing sign-in does not force the server switch');
  forceSignInSwitch(false);
  assert.equal(signInServerOn(), false);
  forceSignInSwitch(undefined);
  assert.equal(signInServerOn(), false, 'back to the build setting, which is off here');
  clear();
});
