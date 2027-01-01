import assert from 'node:assert/strict';
import { test } from 'node:test';

import { autoDownloadFor, onWifi, verdictFor } from './auto-rule';

test('a choice this build does not know, or none, asks', () => {
  for (const kept of ['on', 'wifi', 'off', 'ask']) assert.equal(autoDownloadFor(kept), kept);
  for (const kept of [undefined, null, 'sometimes', 1]) assert.equal(autoDownloadFor(kept), 'ask');
});

test('on downloads, ask asks and off waits for a tap, whatever the connection', () => {
  for (const wifi of [true, false, null]) {
    assert.equal(verdictFor('on', wifi), 'go');
    assert.equal(verdictFor('ask', wifi), 'ask');
    assert.equal(verdictFor('off', wifi), 'off');
  }
});

test('Wi-Fi only waits for Wi-Fi, also until the phone has answered', () => {
  assert.equal(verdictFor('wifi', null), 'wifi');
  assert.equal(verdictFor('wifi', false), 'wifi');
  assert.equal(verdictFor('wifi', true), 'go');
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
