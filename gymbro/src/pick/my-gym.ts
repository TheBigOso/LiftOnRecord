/**
 * My gym (GYM-910, issue #910): the kit the person doesn't have. Optional: nothing is turned off at first, so nothing
 * is hidden. Each change applies right away, everywhere exercises are listed (Pick exercises, Search all exercises,
 * Give me a workout, the stand-in swap and the leaderboard exercise picker all read the library through exercisesIn).
 *
 * Stand-in: kept while the app is open and reset on reload, like the rest of the stand-in. Saving it to the
 * person's workout settings on the server is a follow-up (Database / Dave).
 * On the web a test build can start with kit turned off: ?noKit=6,7 (kit indexes from src/data/exercise-kit.json).
 */

import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

import { parseKitList, toggleKit } from './kit';

const testBuild = __DEV__ || process.env.EXPO_PUBLIC_TEST_BUILD === '1';

let missing: number[] = [];
let missingSet: ReadonlySet<number> = new Set();
const listeners = new Set<() => void>();

function set(next: number[]) {
  missing = next;
  missingSet = new Set(next);
  listeners.forEach((listener) => listener());
}

// Test builds only: the starting list from the address (?noKit=6,7).
if (testBuild && Platform.OS === 'web' && typeof window !== 'undefined') {
  set(parseKitList(new URLSearchParams(window.location.search).get('noKit'), 1000));
}

/** The kit turned off, as a set (empty when My gym hides nothing). */
export function missingKit(): ReadonlySet<number> {
  return missingSet;
}

/** Turns one kit item on (the person has it) or off. */
export function setHasKit(index: number, has: boolean) {
  set(toggleKit(missing, index, has));
}

/** Turns every kit item back on: nothing is hidden. */
export function resetMyGym() {
  if (missing.length) set([]);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The kit turned off, sorted. A screen that lists exercises reads this so it updates when My gym changes. */
export function useMyGym(): readonly number[] {
  return useSyncExternalStore(
    subscribe,
    () => missing,
    () => missing
  );
}

// Test builds only: lets a check script read the list.
if (testBuild && Platform.OS === 'web' && typeof window !== 'undefined') {
  (window as unknown as { __myGym: () => number[] }).__myGym = () => [...missing];
}
