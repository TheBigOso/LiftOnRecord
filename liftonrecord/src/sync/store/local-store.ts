/**
 * Web: the local store is the browser's localStorage (GYM-18.6). expo-sqlite's web build needs a WebAssembly
 * worker and special server headers, so the web uses this simpler fallback. With no localStorage (the static
 * page render during export, or a browser that blocks it) it keeps rows in memory for the visit.
 * Phones use local-store.native.ts instead.
 */

import type { LocalStore } from '../types';

import { KeyValueStore, type TextStorage } from './kv-store';
import { MemoryStore } from './memory-store';

function browserStorage(): TextStorage | undefined {
  try {
    const storage = (globalThis as { localStorage?: TextStorage }).localStorage;
    if (!storage) return undefined;
    storage.setItem('gymbro.sync.probe', '1');
    storage.removeItem('gymbro.sync.probe');
    return storage;
  } catch {
    return undefined;
  }
}

/**
 * `area` keeps a second store's keys apart from the sync engine's (GYM-315 passes 'save', for the loop saved on
 * the device with no account and no server). No area is the sync engine's own keys, exactly as before.
 */
export function makeLocalStore(area?: string): LocalStore {
  const storage = browserStorage();
  return storage ? new KeyValueStore(storage, area) : new MemoryStore();
}
