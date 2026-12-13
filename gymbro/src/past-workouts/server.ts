/**
 * Past workouts on the server (GYM-912). store.ts loads this file only in a server build, and every call here still
 * checks the switch, the sign-in and the sync engine at run time: with any of them missing it does nothing and the
 * device log stays as it is.
 *
 * Writes go through the sync engine (src/sync/domain-past.ts): saved on the phone at once, sent when there is a
 * signal, never twice (the rows' ids are made from the person and the workout's key).
 */

import { currentUserId } from '@/server/auth';
import { getSync } from '@/sync';
import { removePastWorkout, restorePastWorkout, savePastWorkout } from '@/sync/domain-past';

import type { PastWorkout } from './logic';

function ready() {
  const engine = getSync();
  const userId = currentUserId();
  if (!engine || !userId) return null;
  return { engine, userId };
}

function warn(error: unknown) {
  console.warn('Past workout could not be saved for sync', error);
}

export async function writePast(workout: PastWorkout): Promise<void> {
  const parts = ready();
  if (!parts) return;
  await savePastWorkout(parts.engine, parts.userId, {
    key: workout.key,
    day: workout.day,
    name: workout.name,
    groups: workout.groups,
    unit: workout.unit,
    exercises: workout.exercises.map((exercise) => ({ id: exercise.id, sets: exercise.sets })),
  }).catch(warn);
}

export async function removePast(key: string): Promise<void> {
  const parts = ready();
  if (!parts) return;
  await removePastWorkout(parts.engine, parts.userId, key).catch(warn);
}

export async function restorePast(key: string): Promise<void> {
  const parts = ready();
  if (!parts) return;
  await restorePastWorkout(parts.engine, parts.userId, key).catch(warn);
}
