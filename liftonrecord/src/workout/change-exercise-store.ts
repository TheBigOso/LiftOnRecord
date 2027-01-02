/**
 * Saves a changed exercise (GYM-463) in the workout going on or in a finished one, and keeps the last change for its
 * Undo. Undo is there until something else in that workout changes, so it never takes a newer set away.
 */

import { useSyncExternalStore } from 'react';

import { autoDownloads } from '@/exercises/auto-download';
import { exerciseById } from '@/pick/library';
import { setPicked, updateDay } from '@/pick/picks';
import { getSession, setSession, useSession, type Session } from '@/state/session';
import { getTodayWorkout, setsFor, setTodayWorkout, useTodayWorkout, type FinishedWorkout, type PlannedSet } from '@/state/today-workout';

import { clockOf, moveTime, type ExerciseClock } from './times';
import { changedFinished, changedGoing } from './change-exercise';
import { exerciseName, getSwappedOut, lastTime, moveWaitingSets, replaceFinished } from './store';

type Going = {
  kind: 'going';
  from: string;
  to: string;
  /** What the change left, to tell whether anything changed since. */
  sets: Record<string, PlannedSet[]>;
  picks: string[];
  before: { sets: Record<string, PlannedSet[]>; exerciseClock?: ExerciseClock; session: Pick<Session, 'pickedExercises' | 'selectedGroups' | 'groupsFromPicks' | 'loadedExercises'>; putBack: () => void };
};
type Finished = { kind: 'finished'; from: string; to: string; workout: FinishedWorkout; before: FinishedWorkout };

let last: Going | Finished | null = null;
const listeners = new Set<() => void>();

function keep(next: typeof last) {
  last = next;
  listeners.forEach((listener) => listener());
}

function useLast() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => last,
    () => last
  );
}

/** Changes `from` to `to` in the workout on the Exercise page. */
export function changeInWorkout(from: string, to: string) {
  const session = getSession();
  const today = getTodayWorkout();
  if (from === to || !session.pickedExercises.includes(from)) return;
  const { picks, sets } = changedGoing({ picks: session.pickedExercises, sets: today.sets, swappedOut: getSwappedOut() }, from, to, (id) =>
    setsFor(id, lastTime(session, id, today.units, today.finished), today)
  );
  const before = {
    sets: today.sets,
    exerciseClock: today.exerciseClock,
    session: {
      pickedExercises: session.pickedExercises,
      selectedGroups: session.selectedGroups,
      groupsFromPicks: session.groupsFromPicks,
      loadedExercises: session.loadedExercises,
    },
    putBack: moveWaitingSets(from, to),
  };
  const clock = clockOf(today);
  setTodayWorkout({ sets, currentExercise: to, ...(clock ? { exerciseClock: moveTime(clock, from, to) } : {}) });
  setPicked(picks);
  updateDay();
  setSession({ loadedExercises: session.loadedExercises.map((id) => (id === from ? to : id)) });
  autoDownloads([to]);
  keep({ kind: 'going', from, to, sets, picks, before });
}

/** Changes the exercise at `index` of a finished workout to `to`. Stats, records and "last time" read it from there. */
export function changeInFinished(workout: FinishedWorkout, index: number, to: string) {
  if (!getTodayWorkout().finished.includes(workout)) return;
  const next = changedFinished<PlannedSet, FinishedWorkout>(workout, index, { id: to, name: exerciseName(to) }, (id) => exerciseById(id)?.group);
  if (next === workout) return;
  replaceFinished(workout, next);
  keep({ kind: 'finished', from: workout.exercises[index].id, to, workout: next, before: workout });
}

export type Changed = { from: string; to: string; undo: () => void };

/** The change just made in the workout going on, while it can still be undone. */
export function useChangedInWorkout(): Changed | null {
  const change = useLast();
  const { sets } = useTodayWorkout();
  const { pickedExercises } = useSession();
  if (change?.kind !== 'going' || change.sets !== sets || change.picks !== pickedExercises) return null;
  return {
    from: change.from,
    to: change.to,
    undo: () => {
      const { before } = change;
      setTodayWorkout({ sets: before.sets, exerciseClock: before.exerciseClock, currentExercise: change.from });
      setPicked(before.session.pickedExercises);
      setSession(before.session);
      before.putBack();
      keep(null);
    },
  };
}

/** The change just made in this finished workout, while it can still be undone. */
export function useChangedInFinished(workout: FinishedWorkout): Changed | null {
  const change = useLast();
  if (change?.kind !== 'finished' || change.workout !== workout) return null;
  return {
    from: change.from,
    to: change.to,
    undo: () => {
      replaceFinished(change.workout, change.before);
      keep(null);
    },
  };
}
