/**
 * What the Stats buttons change (GYM-76, GYM-141, GYM-142, GYM-146, GYM-73).
 * Navigation itself is left to the caller (useGoTo), so these stay plain functions.
 */

import { setPicked } from '@/pick/picks';
import { addSaved } from '@/pick/saved/saved-store';
import { setSession } from '@/state/session';
import { getTodayWorkout, setTodayWorkout, type FinishedWorkout } from '@/state/today-workout';
import { clearFinishUndo, getFinishUndo, markSwappedOut, restoreRemoved } from '@/workout/store';

import type { StatsWorkout } from './data';
import { getStats, setStats } from './store';

/**
 * Back to the workout and Pick up where you left off (GYM-146, GYM-142): the finished workout becomes
 * the workout in progress again, the same one, with every set, weight, rep and check kept.
 * It leaves the list of finished workouts, so Finish pressed again adds it back once with the new numbers.
 */
export function reopenWorkout(workout: FinishedWorkout, picked: string[], exerciseId?: string) {
  const today = getTodayWorkout();
  const sets = { ...today.sets };
  for (const exercise of workout.exercises) sets[exercise.id] = exercise.sets;
  // A swapped-out exercise stays out of the picks; its checked sets wait in `sets` and count again at the next Finish.
  for (const exercise of workout.exercises) if (exercise.swappedOut) markSwappedOut(exercise.id);
  const started = workout.startedAt;
  setTodayWorkout({
    finished: today.finished.filter((item) => item !== workout),
    sets,
    name: workout.name,
    currentExercise: exerciseId ?? today.currentExercise,
    startedAt: today.startedAt || started || workout.finishedAt,
  });
  const ids = workout.exercises.filter((exercise) => !exercise.swappedOut).map((exercise) => exercise.id);
  setPicked([...ids, ...picked.filter((id) => !ids.includes(id))]);
  setSession({ workoutInProgress: true });
}

/**
 * Undo after Finish (Ryan, 2026-12-08): reopens the workout just finished, exactly as it was, with the same
 * reopenWorkout that Back to the workout uses, plus the open exercise and the removed sets Finish cleared.
 * Returns false when there is nothing to undo (the caller then stays on Stats).
 */
export function undoFinish(picked: string[]): boolean {
  const undo = getFinishUndo();
  clearFinishUndo();
  if (!undo || getTodayWorkout().finished[0] !== undo.workout) return false;
  reopenWorkout(undo.workout, picked, undo.currentExercise);
  restoreRemoved(undo.removed);
  return true;
}

/**
 * Save as a workout (GYM-141): saved once into Saved workouts (src/pick/saved/saved-store.ts), and the button
 * then reads Saved. The name is the one typed on Your workout, else the list shows its muscle groups and date.
 */
export function saveAsWorkout(workout: StatsWorkout, units: 'lb' | 'kg', typedName?: string) {
  const state = getStats();
  if (state.savedAs[workout.key]) return;
  // A name typed on the summary wins (GYM-253); blank keeps the Your workout name, else the groups and date.
  const name = typedName?.trim() || (workout.today ? workout.today.name.trim() : workout.name);
  addSaved({
    name,
    groups: workout.groups,
    units,
    exercises: workout.exercises.map((exercise) => ({
      id: exercise.id,
      sets: exercise.sets.map((set) => ({ weight: set.weight, reps: set.reps, done: false, ...(set.half ? { half: true } : {}) })),
    })),
  });
  setStats({ savedAs: { ...state.savedAs, [workout.key]: name || workout.name } });
}

/**
 * Close a workout with nothing logged (GYM-253): it leaves today's finished list, so Stats, Home and the
 * Leaderboard never count an empty workout. The picks stay, the same as after any Finish.
 * Server build: Finish already marked the session finished with no sets; the server keeps that empty row.
 */
export function discardFinished(workout: FinishedWorkout) {
  clearFinishUndo();
  const today = getTodayWorkout();
  setTodayWorkout({ finished: today.finished.filter((item) => item !== workout) });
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
