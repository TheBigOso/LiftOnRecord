import { startDownloads } from '@/exercises/model-source';
import { dayAfterPicks } from '@/home/groups';
import { getSession, setSession, useSession, type Session } from '@/state/session';
import { setTodayWorkout } from '@/state/today-workout';

import { exerciseById, extrasOf } from './library';
import { newPicks } from './new-picks';

/** How many picked exercises are in each muscle group. Home's Today card reads it. */
function countByGroup(ids: string[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const id of ids) {
    const group = exerciseById(id)?.group;
    if (group) counts[group] = (counts[group] ?? 0) + 1;
  }
  return counts;
}

/** The same count with the extra categories (GYM-418), to see whether something is picked for each one chosen for the day. */
export function countWithExtras(ids: string[]): Record<string, number> {
  const counts = countByGroup(ids);
  for (const id of ids) for (const category of extrasOf(id)) counts[category] = (counts[category] ?? 0) + 1;
  return counts;
}

export function setPicked(ids: string[]) {
  setSession({ pickedExercises: ids, pickedToday: countByGroup(ids), ...(ids.length === 0 ? { loadedExercises: [] } : {}) });
  // The name came with a loaded plan. With its exercises gone, the next workout must not carry it (GYM-327, GYM-344).
  if (ids.length === 0 && !getSession().workoutInProgress) setTodayWorkout({ name: '' });
}

/** Picks chosen by hand: their muscle groups join today's, so a chest exercise on a shoulders day makes it both (GYM-348). */
function pickByHand(ids: string[]) {
  const { workoutInProgress, picksBefore, pickedExercises } = getSession();
  setSession({ picksBefore: workoutInProgress ? (picksBefore ?? pickedExercises) : null });
  setPicked(ids);
  // Nothing picked any more: the sets of a plan that was never started must not wait for the next pick (GYM-470).
  if (ids.length === 0 && !workoutInProgress) setTodayWorkout({ sets: {} });
  updateDay();
}

/** The day's muscle groups after the picks changed (GYM-348). */
export function updateDay() {
  const session = getSession();
  const day = dayAfterPicks(session.selectedGroups, session.groupsFromPicks, session.pickedToday);
  setSession({ selectedGroups: day.selected, groupsFromPicks: day.joined });
}

export function togglePick(current: string[], id: string) {
  // Selecting one starts its download (GYM-435); nothing waits for it.
  if (!current.includes(id)) startDownloads([id]);
  pickByHand(current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
}

export function clearPicks() {
  pickByHand([]);
}

export function toggleStarred(current: string[], id: string): string[] {
  return current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
}

/** The exercises picked during this workout and not added to it yet (GYM-386). */
export function picksToAdd(session: Session): string[] {
  return session.workoutInProgress ? newPicks(session.pickedExercises, session.picksBefore) : [];
}

export { useSession };
