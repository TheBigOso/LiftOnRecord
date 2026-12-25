/**
 * The return address of the confirm sign up email (GYM-319). Run by scripts/check-auth-server.py.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { APP_SIGN_IN_LINK, CONFIRMED_PAGE, confirmReturnAddress, webSignInAddress } from './return-address';

test('GYM-319: on a phone the confirmation email returns to the landing page, never to the app scheme', () => {
  for (let run = 0; run < 10; run++) {
    const address = confirmReturnAddress({ native: true, webOrigin: null });
    assert.equal(address, CONFIRMED_PAGE);
    assert.equal(address, 'https://liftonrecord.com/confirmed');
    assert.ok(address.startsWith('https://'), 'a computer can open it');
    assert.ok(!address.startsWith('liftonrecord://') && !address.startsWith('exp://'));
    // A phone never uses a web origin, even if one is handed in by mistake.
    assert.equal(confirmReturnAddress({ native: true, webOrigin: 'http://localhost:8081' }), CONFIRMED_PAGE);
  }
});

test('GYM-319: on the web the confirmation email returns to the page\'s own origin at /sign-in', () => {
  for (let run = 0; run < 10; run++) {
    assert.equal(confirmReturnAddress({ native: false, webOrigin: 'http://localhost:8081' }), 'http://localhost:8081/sign-in');
    assert.equal(confirmReturnAddress({ native: false, webOrigin: 'https://app.example' }), 'https://app.example/sign-in');
    // A trailing slash on the origin does not double up.
    assert.equal(webSignInAddress('http://localhost:8081/'), 'http://localhost:8081/sign-in');
    // The web with no window (a server render): the landing page, which is always a real address.
    assert.equal(confirmReturnAddress({ native: false, webOrigin: null }), CONFIRMED_PAGE);
  }
});

test('GYM-319: the landing page button opens the app scheme the app registers', () => {
  assert.equal(APP_SIGN_IN_LINK, 'liftonrecord://sign-in');
});
