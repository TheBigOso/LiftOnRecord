/**
 * Where the Workout and Stats screens read records and "compared with last time" (GYM-226):
 * - server build: the training adapter (./server.ts recordsAfterCheck, compareWithLast through currentSessionId,
 *   compareForStart), which still checks the switch and the sign-in at run time and answers nothing without them;
 * - web test build opened with `?server=stand-in`: ./server-stand-in.ts, which answers the same shapes from the
 *   device, so the pictures can show the server path with no server;
 * - otherwise null: nothing is asked, no record message shows, and the screens keep their stand-ins, as before.
 * Each test is written inline so the build drops the branches (and their requires) it cannot take
 * (src/server/gate.ts, check-sync.py step 4).
 */

import { Platform } from 'react-native';

import type { FinishedWorkout } from '@/state/today-workout';

import type { CompareRow } from './compare-last';
import type { BeatenRecord } from './records-text';

export type TrainingReads = {
  /** The records a just-checked set beats (setNumber from 1), biggest first. Empty when offline or none. */
  recordsAfterCheck(exerciseId: string, setNumber: number): Promise<BeatenRecord[]>;
  /** compare_with_last for the workout in progress. Empty when offline or not on the server yet. */
  compareNow(): Promise<CompareRow[]>;
  /** compare_with_last for a finished workout of today. Empty when offline or not on the server. */
  compareForFinished(workout: FinishedWorkout): Promise<CompareRow[]>;
};

function standInAsked(): boolean {
  return Platform.OS === 'web' && typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('server') === 'stand-in';
}

function load(): TrainingReads | null {
  if (process.env.EXPO_PUBLIC_USE_SERVER === '1') {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const adapter: typeof import('./server') = require('./server');
    return {
      recordsAfterCheck: async (exerciseId, setNumber) =>
        // 'reps' is the unit of most_reps_at_weight, one of the four record kinds (GYM-915).
        (await adapter.recordsAfterCheck(exerciseId, setNumber)).map((record) => ({ ...record, unit: record.unit === 'kg' || record.unit === 'reps' ? record.unit : 'lb' })),
      compareNow: async () => {
        const sessionId = adapter.currentSessionId();
        return sessionId ? adapter.compareWithLast(sessionId) : [];
      },
      compareForFinished: async (workout) => (workout.startedAt ? adapter.compareForStart(workout.startedAt) : []),
    };
  }
  if ((__DEV__ || process.env.EXPO_PUBLIC_TEST_BUILD === '1') && standInAsked()) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('./server-stand-in') as TrainingReads;
  }
  return null;
}

let loaded: { reads: TrainingReads | null } | null = null;

/** The reads for this build, decided once (the stand-in by the address the app was opened at). */
export function trainingReads(): TrainingReads | null {
  if (!loaded) loaded = { reads: load() };
  return loaded.reads;
}
