/**
 * Stats on the server (server wave 2, stream s8). store.ts loads this file only in a server build
 * (`process.env.EXPO_PUBLIC_USE_SERVER === '1' ? require('./server') : null`); every call still checks the switch and the sign-in at run time and
 * answers null when either is missing, so the screen keeps adding up the workouts it has on the device.
 * The logic is in ./adapter.ts (tested with a fake client in adapter.test.ts).
 */

import { currentUserId } from '@/server/auth';
import { getSupabase } from '@/server/client';
import { isServerOn } from '@/server/switch';

import * as adapter from './adapter';

// GYM-97: getSupabase() also answers while only the sign-in switch is on, so this file asks isServerOn()
// itself. Before that switch existed, a client coming back was proof the server switch was on; it no longer is.
function ready() {
  if (!isServerOn()) return null;
  const userId = currentUserId();
  const client = getSupabase();
  if (!userId || !client) return null;
  return { userId, client: client as unknown as adapter.StatsClient };
}

export function isLive(): boolean {
  return ready() !== null;
}

export async function total(query: { days: number; unit: adapter.Units; today: string }, nameOf: (id: string) => string) {
  const parts = ready();
  return parts ? adapter.totalStats(parts.client, query, nameOf) : null;
}

export async function exercise(query: { exerciseId: string; days: number; unit: adapter.Units; today: string }, labelOf: (day: string) => string) {
  const parts = ready();
  return parts ? adapter.exerciseStats(parts.client, query, labelOf) : null;
}

export async function periods(query: { exerciseId: string; period: adapter.Period; unit: adapter.Units }) {
  const parts = ready();
  return parts ? adapter.exercisePeriods(parts.client, query) : null;
}

export async function ranges(query: { unit: adapter.Units; today: string }) {
  const parts = ready();
  return parts ? adapter.weightMovedByRange(parts.client, query) : null;
}

export async function bodyWeight() {
  const parts = ready();
  return parts ? adapter.latestBodyWeight(parts.client, parts.userId) : null;
}
