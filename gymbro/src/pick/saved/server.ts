/**
 * Saved workouts on the server (server wave 2, stream s8; GYM-125 to GYM-128, GYM-177, GYM-192, GYM-201).
 * saved-store.ts loads this file only in a server build (`process.env.EXPO_PUBLIC_USE_SERVER === '1' ? require('./server') : null`), and every
 * call here still checks the switch, the sign-in and the sync engine at run time: with any of them missing it
 * answers null or does nothing, and the store keeps its own copy.
 *
 * Writes go through the sync engine (src/sync/domain-saved.ts): saved on the device at once, sent when there is
 * a signal, never twice. Recently removed and Restore are server calls.
 */

import { currentUserId } from '@/server/auth';
import { getSupabase } from '@/server/client';
import { isServerOn } from '@/server/switch';
import { getSync } from '@/sync';
import {
  pullSaved,
  recentlyRemoved,
  removeSavedWorkout,
  restoreSavedWorkout,
  saveSavedWorkout,
  savedWorkouts,
  type RpcClient,
  type SavedWorkoutRead,
} from '@/sync/domain-saved';
import { newId as makeId } from '@/sync/ids';

import type { RemovedSaved, SavedWorkout } from './saved-store';

/** The switch is on (a server build with the Supabase address and key): the stand-in data is not shown. */
export function serverOn(): boolean {
  return isServerOn();
}

function ready() {
  const engine = getSync();
  const userId = currentUserId();
  const client = getSupabase();
  if (!engine || !userId || !client) return null;
  return { engine, userId, client: client as unknown as RpcClient };
}

export function newId(): string {
  return makeId();
}

/** A server saved workout in the store's shape. The coach row keeps its server id here; the store calls it 'coach'. */
export function toStore(read: SavedWorkoutRead): SavedWorkout {
  return {
    id: read.id,
    name: read.name,
    groups: read.groups,
    savedOn: read.savedOn,
    units: read.unit,
    exercises: read.exercises.map((exercise) => ({
      id: exercise.exerciseId,
      sets: exercise.sets.map((set) => ({ weight: set.weight, reps: set.reps, done: false, ...(set.half ? { half: true } : {}) })),
      // GYM-915: a saved superset loads back paired.
      ...(exercise.supersetGroup != null ? { supersetGroup: exercise.supersetGroup } : {}),
    })),
  };
}

export type ServerSaved = { saved: SavedWorkout[]; coach: SavedWorkout | null; coachId: string | null; removed: RemovedSaved[] };

/**
 * Pulls the person's saved workouts and reads Recently removed. Null when not ready (signed out, switch off).
 * With no connection it answers from the device copy, and Recently removed keeps what the store had (removed: null).
 */
export async function loadSaved(): Promise<(Omit<ServerSaved, 'removed'> & { removed: RemovedSaved[] | null }) | null> {
  const parts = ready();
  if (!parts) return null;
  await pullSaved(parts.engine);
  const all = await savedWorkouts(parts.engine, parts.userId);
  const coachRead = all.find((item) => item.isCoach) ?? null;
  let removed: RemovedSaved[] | null = null;
  try {
    removed = (await recentlyRemoved(parts.client, parts.engine, parts.userId)).map((item) => ({
      workout: toStore(item),
      removedAt: Date.parse(item.removedAt),
      coach: item.isCoach,
    }));
  } catch (error) {
    console.warn('Recently removed workouts could not be read', error);
  }
  return {
    saved: all.filter((item) => !item.isCoach).map(toStore),
    coach: coachRead ? { ...toStore(coachRead), id: 'coach' } : null,
    coachId: coachRead?.id ?? null,
    removed,
  };
}

/** Saves a workout (Save as a workout, a shared copy, or the accepted coach workout). False when not ready. */
export async function writeSaved(workout: SavedWorkout, options: { isCoach?: boolean; serverId?: string } = {}): Promise<boolean> {
  const parts = ready();
  if (!parts) return false;
  await saveSavedWorkout(parts.engine, parts.userId, {
    id: options.serverId ?? workout.id,
    name: workout.name,
    groups: workout.groups,
    savedOn: workout.savedOn,
    unit: workout.units,
    isCoach: !!options.isCoach,
    exercises: workout.exercises.map((exercise) => ({
      exerciseId: exercise.id,
      sets: exercise.sets.map((set) => ({ weight: set.weight, reps: set.reps, half: set.half })),
      ...(exercise.supersetGroup === undefined ? {} : { supersetGroup: exercise.supersetGroup }),
    })),
  });
  return true;
}

/** Remove (GYM-127): sets removed_at on the server row. */
export async function removeSaved(serverId: string): Promise<boolean> {
  const parts = ready();
  if (!parts) return false;
  await removeSavedWorkout(parts.engine, parts.userId, serverId);
  return true;
}

/** Restore (GYM-201). Throws SavedCallError (offline or refused) when the server says no. */
export async function restoreSaved(serverId: string): Promise<{ workout: SavedWorkout; coach: boolean } | null> {
  const parts = ready();
  if (!parts) return null;
  const read = await restoreSavedWorkout(parts.client, parts.engine, serverId);
  return { workout: toStore(read), coach: read.isCoach };
}
