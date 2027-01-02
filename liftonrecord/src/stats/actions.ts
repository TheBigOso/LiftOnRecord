/**
 * What the Stats buttons change (GYM-76, GYM-141, GYM-142, GYM-146, GYM-73).
 * Navigation itself is left to the caller (useGoTo), so these stay plain functions.
 */

import { setPicked } from '@/pick/picks';
import { addSaved, findSaved, renameSaved } from '@/pick/saved/saved-store';
import { setSession } from '@/state/session';
import { getTodayWorkout, setTodayWorkout, type FinishedWorkout } from '@/state/today-workout';
import { clearFinishUndo, discardOnServer, getFinishUndo, markSwappedOut, renameFinished, replaceFinished, restoreRemoved } from '@/workout/store';

import { changeUnit } from '@/workout/sets';
import { clockOf, shiftSets } from '@/workout/times';

import { workoutName, type StatsWorkout } from './data';
import { movedTo } from './move-day';
import { getStats, setStats } from './store';

/**
 * Back to the workout and Pick up where you left off (GYM-146, GYM-142): the finished workout becomes
 * the workout in progress again, the same one, with every set, weight, rep and check kept.
 * It leaves the list of finished workouts, so Finish pressed again adds it back once with the new numbers.
 */
export function reopenWorkout(workout: FinishedWorkout, picked: string[], exerciseId?: string) {
  const today = getTodayWorkout();
  const sets = { ...today.sets };
  for (const exercise of workout.exercises) sets[exercise.id] = exercise.sets.map((set) => ({ ...set, weight: changeUnit(set.weight, workout.units ?? today.units, today.units) }));
  // A swapped-out exercise stays out of the picks; its checked sets wait in `sets` and count again at the next Finish.
  for (const exercise of workout.exercises) if (exercise.swappedOut) markSwappedOut(exercise.id);
  const startedAt = today.startedAt || workout.startedAt || workout.finishedAt;
  // Every exercise goes on from the time it had, also one changed by hand (GYM-487).
  const going = clockOf(today);
  const ms = { ...going?.ms };
  for (const { id, tookMs } of workout.exercises) if (tookMs) ms[id] = (ms[id] ?? 0) + tookMs;
  setTodayWorkout({
    finished: today.finished.filter((item) => item !== workout),
    sets,
    name: workout.name,
    currentExercise: exerciseId ?? today.currentExercise,
    startedAt,
    exerciseClock: { start: startedAt, mark: going?.mark ?? workout.finishedAt, ms },
    // The 8 hours start again, and with no new set it closes at the end it had (GYM-462).
    lastEntryAt: 0,
    reopened: { at: Date.now(), end: workout.finishedAt },
  });
  const ids = workout.exercises.filter((exercise) => !exercise.swappedOut).map((exercise) => exercise.id);
  setPicked([...ids, ...picked.filter((id) => !ids.includes(id))]);
  setSession({ workoutInProgress: true });
}

/**
 * Back to the workout right after Finish (Ryan, 2026-12-08 and 2026-12-21): reopens the workout just finished with
 * reopenWorkout, plus the removed sets Finish cleared. It opens on the exercise that was open at Finish, unless that
 * one is all checked off and another has sets left: then on that one (`unfinishedId`).
 * Returns false when Stats was left since Finish; the caller then uses reopenWorkout on its own.
 */
export function undoFinish(picked: string[], unfinishedId?: string): boolean {
  const undo = getFinishUndo();
  clearFinishUndo();
  if (!undo || !getTodayWorkout().finished.includes(undo.workout)) return false;
  const openAtFinish = undo.workout.exercises.find((exercise) => exercise.id === undo.currentExercise);
  const stay = !unfinishedId || !!openAtFinish?.sets.some((set) => !set.done);
  reopenWorkout(undo.workout, picked, stay ? undo.currentExercise : unfinishedId);
  restoreRemoved(undo.removed);
  return true;
}

/**
 * Save as a workout (GYM-141): saved once into Saved workouts (src/pick/saved/saved-store.ts), and the button
 * then reads Saved. The name is the workout's own (GYM-344), else the list shows its muscle groups and date.
 */
export function saveAsWorkout(workout: StatsWorkout, units: 'lb' | 'kg') {
  if (getStats().savedAs[workout.key]) return;
  const { name, id } = saveCopy(workout, units);
  const { savedAs, savedIds } = getStats();
  setStats({ savedAs: { ...savedAs, [workout.key]: name || workout.name }, savedIds: { ...savedIds, [workout.key]: id } });
}

/** Puts a copy of a finished workout in Saved workouts, and gives back its id and the name it was saved with ('' without one). */
export function saveCopy(workout: StatsWorkout, units: 'lb' | 'kg'): { name: string; id: string } {
  // The box on the page after Finish names the workout itself (GYM-344), so its name is the one to save.
  const name = workout.today ? workout.today.name.trim() : (workout.typedName ?? workout.name);
  const saved = addSaved({
    name,
    groups: workout.groups,
    units,
    exercises: workout.exercises.map((exercise) => ({
      id: exercise.id,
      sets: exercise.sets.map((set) => ({ weight: set.weight, reps: set.reps, done: false, ...(set.half ? { half: true } : {}), ...(set.minutes === undefined ? {} : { minutes: set.minutes }) })),
    })),
  });
  return { name, id: saved.id };
}

/**
 * The name box after Finish (GYM-344). Once the workout is saved, its saved copy takes the new name too (GYM-416),
 * unless the copy was given a name of its own on Saved workouts, or was removed.
 */
export function renameWorkout(workout: StatsWorkout, name: string) {
  const { today, key } = workout;
  if (!today) return;
  renameFinished(today, name);
  const { savedAs, savedIds } = getStats();
  const copy = savedIds[key] ? findSaved(savedIds[key]) : null;
  if (!copy || copy.name !== today.name.trim()) return;
  renameSaved(copy.id, name);
  setStats({ savedAs: { ...savedAs, [key]: name.trim() || workoutName('', workout.groups, workout.daysAgo) } });
}

/**
 * Change date (GYM-461): the finished workout moves to `day` ("YYYY-MM-DD"). Home's calendar, history, Stats, records and
 * "last time" all read the finished list, so they follow. What Stats remembers about it is kept by its finish time,
 * so that moves along.
 */
export function changeDay(workout: FinishedWorkout, day: string) {
  const { finished } = getTodayWorkout();
  if (!finished.includes(workout)) return;
  const moved = movedTo(workout, day, Date.now(), finished.filter((item) => item !== workout).map((item) => item.finishedAt));
  const next = shiftSets(moved, moved.finishedAt - workout.finishedAt);
  const [from, to] = [`today-${workout.finishedAt}`, `today-${next.finishedAt}`];
  replaceFinished(workout, next);
  const move = <T,>(all: Record<string, T>) => Object.fromEntries(Object.entries(all).map(([key, value]) => [key === from ? to : key, value]));
  const { saved, savedAs, savedIds, closed, draftFor } = getStats();
  setStats({ saved: move(saved), savedAs: move(savedAs), savedIds: move(savedIds), closed: closed.map((key) => (key === from ? to : key)), draftFor: draftFor === from ? to : draftFor });
}

/**
 * Throws a finished workout away: Done with nothing logged (GYM-253), and Cancel, don't save workout (Ryan,
 * 2026-12-21). It leaves today's finished list, so Stats, Home, the records and the Leaderboard never count it. The
 * picks were cleared by Finish. Server build: the session Finish saved is removed there too.
 */
export function discardFinished(workout: FinishedWorkout) {
  clearFinishUndo();
  const today = getTodayWorkout();
  setTodayWorkout({ finished: today.finished.filter((item) => item !== workout) });
  discardOnServer(workout);
}

/** Done (GYM-73, GYM-76, GYM-139, GYM-140): keeps the note and the Share choice, and closes the finish-up. */
export function finishUp(key: string) {
  const state = getStats();
  const draft = state.draftFor === key ? { note: state.draftNote, share: state.draftShare } : { note: '', share: false };
  setStats({
    saved: { ...state.saved, [key]: draft },
    closed: state.closed.includes(key) ? state.closed : [...state.closed, key],
    draftFor: '',
    draftNote: '',
    draftShare: false,
  });
}
