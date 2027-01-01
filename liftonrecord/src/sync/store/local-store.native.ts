/** Phones: the local store is an expo-sqlite database (GYM-18.6). Metro picks this file on iOS and Android. */

import { openDatabaseAsync } from 'expo-sqlite';

import type { LocalStore } from '../types';

import { SqliteStore } from './sqlite-store';

/**
 * One database at a time. On the very first start the folder they live in does not exist yet, and two opened at once (the
 * saved workouts and the answer to the terms, GYM-467) both tried to make it: Android then refused one of them, so the
 * terms were asked again at the next start, and the workouts could just as well have been the ones not saved.
 */
let turn: Promise<unknown> = Promise.resolve();
function openInTurn(file: string) {
  const opened = turn.then(() => openDatabaseAsync(file));
  turn = opened.catch(() => undefined);
  return opened;
}

/**
 * `area` opens a second database file beside the sync engine's (GYM-315 passes 'save', which opens
 * gymbro-save.db): the two are separate files, so clear() on one cannot empty the other. No area is
 * gymbro-sync.db, exactly as before.
 */
export function makeLocalStore(area?: string): LocalStore {
  const file = area ? `gymbro-${area}.db` : 'gymbro-sync.db';
  return new SqliteStore(() => openInTurn(file));
}
