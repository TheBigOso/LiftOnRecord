/**
 * Workout settings on the server (server wave 2, stream s8). store.ts loads this file only in a server build
 * (`process.env.EXPO_PUBLIC_USE_SERVER === '1' ? require('./server') : null`); every call still checks the switch, the sign-in and the sync engine
 * at run time and answers null when any is missing, so the store keeps its stand-in behaviour.
 * The logic is in ./adapter.ts (tested with a fake client in adapter.test.ts).
 */

import { currentUserId } from '@/server/auth';
import { getSupabase } from '@/server/client';
import { isServerOn } from '@/server/switch';
import { getSync, TABLES } from '@/sync';

import { loadSettings, saveSettings, type SaveResult, type ServerSettings, type SettingsClient } from './adapter';
import type { GoalKey, StyleKey } from './options';

// GYM-97: getSupabase() also answers while only the sign-in switch is on, so this file asks isServerOn()
// itself. Before that switch existed, a client coming back was proof the server switch was on; it no longer is.
function ready() {
  if (!isServerOn()) return null;
  const engine = getSync();
  const userId = currentUserId();
  const client = getSupabase();
  if (!engine || !userId || !client) return null;
  return { engine, userId, client: client as unknown as SettingsClient };
}

/** True when saves go to the server (switch on, signed in). */
export function isLive(): boolean {
  return ready() !== null;
}

/** False only when the sync engine knows there is no signal. */
export function online(): boolean {
  return getSync()?.getStatus().online ?? true;
}

export async function load(): Promise<ServerSettings | null> {
  const parts = ready();
  if (!parts) return null;
  return loadSettings(parts.client, parts.userId);
}

export async function save(choice: {
  goal: GoalKey;
  style: StyleKey;
  styleChanged: boolean;
  standard: { sets: number; reps: number };
}): Promise<SaveResult | null> {
  const parts = ready();
  if (!parts) return null;
  return saveSettings(parts.client, parts.engine, TABLES.workoutSettings, parts.userId, choice, online());
}
