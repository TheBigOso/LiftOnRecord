import { getSession, setSession, useSession } from '@/state/session';
import { setTodayWorkout } from '@/state/today-workout';

import { exerciseById } from './library';

/** How many picked exercises are in each muscle group. Home's Today card reads it. */
function countByGroup(ids: string[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const id of ids) {
    const group = exerciseById(id)?.group;
    if (group) counts[group] = (counts[group] ?? 0) + 1;
  }
  return counts;
}

export function setPicked(ids: string[]) {
  setSession({ pickedExercises: ids, pickedToday: countByGroup(ids) });
  // The name came with a loaded plan. With its exercises gone, the next workout must not carry it (GYM-327, GYM-344).
  if (ids.length === 0 && !getSession().workoutInProgress) setTodayWorkout({ name: '' });
}

export function togglePick(current: string[], id: string) {
  setPicked(current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
}

export function toggleStarred(current: string[], id: string): string[] {
  return current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
}

export { useSession };
