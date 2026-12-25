/** Phones: the local store is an expo-sqlite database (GYM-18.6). Metro picks this file on iOS and Android. */

import { openDatabaseAsync } from 'expo-sqlite';

import type { LocalStore } from '../types';

import { SqliteStore } from './sqlite-store';

/**
 * `area` opens a second database file beside the sync engine's (GYM-315 passes 'save', which opens
 * gymbro-save.db): the two are separate files, so clear() on one cannot empty the other. No area is
 * gymbro-sync.db, exactly as before.
 */
export function makeLocalStore(area?: string): LocalStore {
  const file = area ? `gymbro-${area}.db` : 'gymbro-sync.db';
  return new SqliteStore(() => openDatabaseAsync(file));
}
