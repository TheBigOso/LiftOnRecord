/**
 * The app's door to the data layer (GYM-18.6). getSync() gives the one sync engine, or null while the server
 * switch is off (the default). Screens wired to the server must treat null as "keep using the stand-in store",
 * so nothing changes for the app until the integrator turns the switch on.
 *
 * Nothing here runs at import time: the local database, the network listener and the Supabase client are
 * made on the first getSync() call with the switch on.
 *
 * GYM-315 left this file alone on purpose. Saving the loop on the device with no account and no server does not
 * run the engine: an engine exists to hold an outbox and merge against a server, and with nothing to send to, an
 * outbox could never empty. src/save/saved-loop.ts therefore uses the same device store the engine would have
 * used (./store/local-store, in its own area) and nothing else, so turning EXPO_PUBLIC_USE_SERVER on later
 * behaves exactly as it did before GYM-315, and the account sync that comes after (GYM-256 part B) is free to
 * read what was saved on the device and send it up.
 */

import { useSyncExternalStore } from 'react';

import { getSupabase } from '@/server/client';
import { isServerOn } from '@/server/switch';
import { SupabaseTransport } from '@/server/transport';

import { SyncEngine, type SyncStatus } from './engine';
import { currentlyOnline, watchNetwork } from './network';
import { makeLocalStore } from './store/local-store';

let engine: SyncEngine | null = null;

export function getSync(): SyncEngine | null {
  if (!isServerOn()) return null;
  if (engine) return engine;
  const supabase = getSupabase();
  if (!supabase) return null;
  const made = new SyncEngine({
    store: makeLocalStore(),
    transport: new SupabaseTransport(supabase),
    online: currentlyOnline(),
  });
  engine = made;
  watchNetwork((online) => void made.setOnline(online));
  void made.start();
  return made;
}

const OFF: SyncStatus = { online: true, pending: 0, stuck: 0, syncing: false };

/** Sync status for screens (pending count, online, last error). Stays at "nothing pending" while the switch is off. */
export function useSyncStatus(): SyncStatus {
  return useSyncExternalStore(
    (notify) => getSync()?.subscribe(notify) ?? (() => {}),
    () => getSync()?.getStatus() ?? OFF,
    () => OFF
  );
}

export { PENDING, SyncEngine, type SyncStatus } from './engine';
export * from './domain';
export { useOnline } from './network';
export { TABLES, ruleFor } from './rules';
