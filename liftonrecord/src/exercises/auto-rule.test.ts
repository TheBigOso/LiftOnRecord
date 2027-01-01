import assert from 'node:assert/strict';
import { test } from 'node:test';

import { autoDownloadFor, onWifi, verdictFor } from './auto-rule';

test('a choice this build does not know, or none, is on', () => {
  assert.equal(autoDownloadFor('wifi'), 'wifi');
  assert.equal(autoDownloadFor('off'), 'off');
  for (const kept of [undefined, null, 'sometimes', 1]) assert.equal(autoDownloadFor(kept), 'on');
});

test('the warning comes before the first download, and never when downloads are off', () => {
  assert.equal(verdictFor({ setting: 'on', warned: false, wifi: true }), 'ask');
  assert.equal(verdictFor({ setting: 'wifi', warned: false, wifi: false }), 'ask');
  assert.equal(verdictFor({ setting: 'off', warned: false, wifi: true }), 'off');
  assert.equal(verdictFor({ setting: 'on', warned: true, wifi: false }), 'go');
});

test('Wi-Fi only waits for Wi-Fi, also until the phone has answered', () => {
  assert.equal(verdictFor({ setting: 'wifi', warned: true, wifi: null }), 'wifi');
  assert.equal(verdictFor({ setting: 'wifi', warned: true, wifi: false }), 'wifi');
  assert.equal(verdictFor({ setting: 'wifi', warned: true, wifi: true }), 'go');
});

test('what counts as Wi-Fi', () => {
  const at = (type: string, details: unknown = null, browser = false) => onWifi({ type, isConnected: type !== 'none', details }, browser);
  assert.equal(at('wifi', { isConnectionExpensive: false }), true);
  assert.equal(at('ethernet'), true);
  assert.equal(at('wifi', { isConnectionExpensive: true }), false);
  assert.equal(at('vpn', { isConnectionExpensive: true }), false);
  for (const type of ['cellular', 'none', 'unknown']) assert.equal(at(type), false);
  assert.equal(at('unknown', null, true), true);
  assert.equal(at('cellular', null, true), false);
});
