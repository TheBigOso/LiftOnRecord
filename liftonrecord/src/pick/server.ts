/**
 * Server adapter for Pick exercises (server wave 2, GYM-44.2, GYM-14, GYM-87). Loaded only in server builds
 * (src/workout/server.ts drives it); every function does nothing and answers empty while the switch is off,
 * the sync engine is missing or nobody is signed in.
 *
 * - Today's picks are the person's planned session for their day (saveTodayPicks, todayPicks in src/sync/domain.ts).
 * - Stars are favorites rows, removed with deleted_at so other devices learn about it (syncStars, starredExercises).
 */

import { getSync, localDay, saveTodayPicks, starredExercises, syncStars, todayPicks } from '@/sync';
import { isServerOn } from '@/server/switch';

function engine() {
  return isServerOn() ? getSync() : null;
}

/** Saves today's ticked groups and picked exercises (in the order picked). */
export async function savePicks(userId: string, groups: string[], exercises: string[], day: string = localDay()) {
  const sync = engine();
  if (!sync) return false;
  await saveTodayPicks(sync, userId, { groups, exercises, day });
  return true;
}

/** Today's picks on this device (after a sign-in pull), or null when there are none for today. */
export async function loadPicks(userId: string, day: string = localDay()): Promise<{ groups: string[]; exercises: string[] } | null> {
  const sync = engine();
  if (!sync) return null;
  const picks = await todayPicks(sync, userId, day);
  if (!picks) return null;
  return { groups: Array.isArray(picks.groups) ? picks.groups.map(String) : [], exercises: picks.exercises };
}

/** Writes the stars that changed. */
export async function saveStars(userId: string, starred: string[]) {
  const sync = engine();
  if (!sync) return 0;
  return syncStars(sync, userId, starred);
}

/** The person's live stars on this device, oldest first. */
export async function loadStars(userId: string): Promise<string[]> {
  const sync = engine();
  if (!sync) return [];
  return starredExercises(sync, userId);
}
