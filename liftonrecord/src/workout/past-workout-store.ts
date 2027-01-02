/**
 * Saves a fixed finished workout, or one added for a missed day (GYM-912), and keeps the last of these for its Undo. Undo
 * is there until that workout changes again, so it never takes a newer change away.
 */

import { useSyncExternalStore } from 'react';

import { exerciseById } from '@/pick/library';
import { getTodayWorkout, setTodayWorkout, type FinishedWorkout } from '@/state/today-workout';
import { newestFirst } from '@/stats/move-day';

import { fixedWorkout, groupsOf, noonOn } from './past-workout';
import { replaceFinished } from './store';

/** `before` is the workout as it was. An added one has none. */
type Last = { workout: FinishedWorkout; before?: FinishedWorkout; what: 'sets' | 'times' };

let last: Last | null = null;
const listeners = new Set<() => void>();

function keep(next: Last | null) {
  last = next;
  listeners.forEach((listener) => listener());
}

const groupOf = (id: string) => exerciseById(id)?.group;

export function saveFixed(workout: FinishedWorkout, exercises: FinishedWorkout['exercises']) {
  if (!getTodayWorkout().finished.includes(workout)) return;
  const next = fixedWorkout(workout, exercises, groupOf);
  if (next === workout) return;
  replaceFinished(workout, next);
  keep({ workout: next, before: workout, what: 'sets' });
}

/** The same for its times (GYM-484, GYM-485, GYM-487). */
export function saveTimes(workout: FinishedWorkout, next: FinishedWorkout) {
  if (next === workout || !getTodayWorkout().finished.includes(workout)) return;
  replaceFinished(workout, next);
  keep({ workout: next, before: workout, what: 'times' });
}

export function addMissed(day: string, exercises: FinishedWorkout['exercises']) {
  const { finished, units } = getTodayWorkout();
  const workout: FinishedWorkout = { name: '', groups: groupsOf(exercises, groupOf), finishedAt: noonOn(day, finished.map((item) => item.finishedAt)), exercises, units };
  setTodayWorkout({ finished: newestFirst([workout, ...finished]) });
  keep({ workout, what: 'sets' });
}

/** What was just done to the sets, or the times, of this workout, while it can still be undone. */
export function useJustFixed(workout: FinishedWorkout | undefined, what: Last['what']): { text: string; undo: () => void } | null {
  const change = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => last,
    () => last
  );
  if (!change || change.workout !== workout || change.what !== what) return null;
  const { before } = change;
  return {
    text: before ? (what === 'times' ? 'Times changed.' : 'Sets changed.') : 'Workout added.',
    undo: () => {
      if (before) replaceFinished(change.workout, before);
      else setTodayWorkout({ finished: getTodayWorkout().finished.filter((item) => item !== change.workout) });
      keep(null);
    },
  };
}
