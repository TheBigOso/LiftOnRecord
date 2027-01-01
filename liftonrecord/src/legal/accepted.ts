/**
 * Whether the person agreed to the terms on this device (GYM-467, issue 1218). Kept in its own small store, apart from
 * the saved workouts, so signing out or trouble with the workouts' copy does not touch it, and the other way round.
 *
 * Builds for the check scripts (EXPO_PUBLIC_TEST_BUILD=1) do not ask, because those scripts start on a fresh app at any
 * address. `?terms=ask` in the address turns it on there, the way `?save=on` does (src/save/save-on-device.ts).
 */

import { useSyncExternalStore } from 'react';

import { makeLocalStore } from '@/sync/store/local-store';
import type { LocalStore } from '@/sync/types';

import { readAccepted, termsAnswer, type Accepted, type TermsAnswer } from './accepted-rules';
import { termsVersion } from './text';

const KEY = 'accepted';
const builtForChecks = process.env.EXPO_PUBLIC_TEST_BUILD === '1';

function asks(): boolean {
  if (!builtForChecks) return true;
  if (typeof window === 'undefined' || typeof window.location === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('terms') === 'ask';
}

let store: LocalStore | null = null;
let started = false;
let answer: TermsAnswer | 'reading' = 'reading';
const listeners = new Set<() => void>();

function setAnswer(next: TermsAnswer) {
  answer = next;
  listeners.forEach((listener) => listener());
}

/** Reads the answer kept on the device. Called once by the root layout. */
export function startTerms(): void {
  if (started) return;
  started = true;
  if (!asks()) {
    setAnswer('accepted');
    return;
  }
  store = makeLocalStore('terms');
  store
    .getMeta(KEY)
    .catch((error) => {
      console.warn('Whether the terms were accepted could not be read, so the app asks.', error);
      return undefined;
    })
    .then((text) => setAnswer(termsAnswer(readAccepted(text), termsVersion)));
}

/** I agree. The app opens at once; if the device cannot keep the answer, as on a full phone, it asks again next time. */
export function acceptTerms(): void {
  const accepted: Accepted = { version: termsVersion, at: new Date().toISOString() };
  store?.setMeta(KEY, JSON.stringify(accepted)).catch((error) => console.warn('That the terms were accepted could not be saved.', error));
  setAnswer('accepted');
}

/** `reading` only for a moment at start. The page render during an export counts as accepted; the browser then asks. */
export function useTermsAnswer(): TermsAnswer | 'reading' {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => answer,
    () => 'accepted'
  );
}
