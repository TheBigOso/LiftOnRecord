/**
 * The record message on the Workout screen (GYM-203, GYM-226). After a set is checked, the server says which of the
 * person's records it beats (set_records, best ever and 90 days), and the screen shows the biggest one with the
 * rest one tap away. Server builds only (and the test build's `?server=stand-in`, ./training-reads.ts): with the
 * switch off nothing is asked and no message shows, as before. World records are not in set_records yet, so the
 * world level and its Free plan Go Pro line are not shown. Once the set has been sent, "compared with last time" is
 * asked again too (./compare.ts), so the line matches the server.
 */

import { useSyncExternalStore } from 'react';

import { refreshCompare } from './compare';
import { biggestFirst, type BeatenRecord } from './records-text';
import { trainingReads } from './training-reads';

export type RecordMessage = { key: number; exerciseId: string; setNumber: number; records: BeatenRecord[] };

let current: RecordMessage | null = null;
let nextKey = 1;
const listeners = new Set<() => void>();

function set(next: RecordMessage | null) {
  current = next;
  listeners.forEach((listener) => listener());
}

/** Shows a message (also for tests and the test build). An empty list closes it. */
export function showRecords(exerciseId: string, setNumber: number, records: BeatenRecord[]) {
  set(records.length ? { key: nextKey++, exerciseId, setNumber, records: biggestFirst(records) } : null);
}

export function closeRecordMessage() {
  set(null);
}

/** Called when a set is checked off (setNumber from 1). Asks the server in the background; never blocks. */
export function noteSetChecked(exerciseId: string, setNumber: number) {
  const reads = trainingReads();
  if (!reads) return;
  // After the screen's own update of the sets, so the saved workout has this tick.
  setTimeout(() => {
    reads
      .recordsAfterCheck(exerciseId, setNumber)
      .then((records) => {
        if (records.length) showRecords(exerciseId, setNumber, records);
      })
      .catch((error: unknown) => console.warn('Records could not be read', error))
      .finally(refreshCompare);
  }, 0);
}

// Test build only: lets scripts/check-workout.py show a message with the switch off, to check its layout and taps.
if (process.env.EXPO_PUBLIC_TEST_BUILD === '1' && typeof window !== 'undefined') {
  (window as unknown as { __gymShowRecords?: typeof showRecords }).__gymShowRecords = showRecords;
}

export function useRecordMessage(): RecordMessage | null {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => current,
    () => null
  );
}
