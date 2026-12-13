/**
 * The door to what the phone remembers with the server switch off (GYM-257). Stores and screens outside src/sync
 * may import this file (check-sync.py step 2 allows it): nothing here, and nothing it imports, loads the Supabase
 * client or the server layer, so it adds no server code to a switch-off bundle (check-sync.py step 4).
 *
 * The app's own wiring (which stores are saved, and when) is src/state/remember.ts.
 */

import { PhoneMemory } from './phone-memory';

/**
 * The phone's memory on this device's local store: expo-sqlite on phones, localStorage on the web.
 * The local store is loaded here, when first asked for, not at the top of the file: if the phone's database module
 * cannot be loaded, that is an error the caller catches (the app then runs in memory, as it did before) instead of
 * one that stops the app while it starts.
 */
export function openPhoneMemory(): PhoneMemory {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { makeLocalStore } = require('../store/local-store') as typeof import('../store/local-store');
  return new PhoneMemory(makeLocalStore());
}

export { localDay } from '../domain';
export { mergeHistory, phoneHistory, phoneLastSession, type LastSessionNumbers, type PhoneHistoryLine } from './history';
export { PhoneMemory, type Loaded, type MemoryStatus } from './phone-memory';
export {
  REMEMBER_VERSION,
  picksExpired,
  reopenPlan,
  type Remembered,
  type RememberedFinished,
  type RememberedSavedWorkouts,
  type RememberedSession,
  type RememberedSettings,
  type RememberedStats,
  type RememberedToday,
  type RememberedWorkoutScreen,
  type ReopenPlan,
  type SliceKey,
  type Units,
} from './shape';
