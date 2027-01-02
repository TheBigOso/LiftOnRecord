/**
 * What the buttons of Your workout do to today's workout (GYM-90, GYM-89, GYM-92).
 * Every number is written to src/state/today-workout.ts; nothing is copied.
 */

import { autoDownloads } from '@/exercises/auto-download';
import { areTimes } from '@/exercises/timed';
import type { HistoryEntry } from '@/home/history';
import { open } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { setPicked } from '@/pick/picks';
import { getSession, setSession, type Session } from '@/state/session';
import { getTodayWorkout, setTodayWorkout, setsFor, type PlannedSet, type TodayWorkout } from '@/state/today-workout';
import { lastFinished } from '@/workout/sets';
import { finishWorkout } from '@/workout/store';

import { lastTimeFor, resize, toStandard } from './numbers';
import { getView, setView } from './store';

/**
 * One exercise's sets as they show now: set already, or its starting sets. A screen passes the `workout` it got
 * from useTodayWorkout, so the React Compiler sees the record as an input and does not keep an old answer.
 */
export function rowsFor(id: string, history: HistoryEntry[], workout: TodayWorkout = getTodayWorkout()): PlannedSet[] {
  // The workouts finished on this device first, set by set (GYM-376), the same as the Workout page.
  return setsFor(id, lastFinished(workout.finished, id, workout.units) ?? lastTimeFor(history, id, workout.units), workout);
}

function writeRows(id: string, rows: PlannedSet[]) {
  const workout = getTodayWorkout();
  setTodayWorkout({ sets: { ...workout.sets, [id]: rows } });
}

/** One fewer set, one more set, or a typed count. A removed set returns with its numbers. */
export function changeCount(id: string, count: number, history: HistoryEntry[]) {
  const view = getView();
  const result = resize(rowsFor(id, history), count, view.stash[id] ?? []);
  setView({
    stash: { ...view.stash, [id]: result.stash },
    // An editor on a row that is gone closes.
    openSet: view.openSet && view.openSet.id === id && view.openSet.index >= result.rows.length ? null : view.openSet,
  });
  writeRows(id, result.rows);
}

/** Changes one set only. */
export function changeSet(id: string, index: number, change: Partial<Pick<PlannedSet, 'weight' | 'reps' | 'minutes'>>, history: HistoryEntry[]) {
  const rows = rowsFor(id, history).map((row, at) => (at === index ? { ...row, ...change } : row));
  writeRows(id, rows);
}

/** One exercise's rows set to the standard sets and reps, keeping every checked set as it is. */
export function standardKeepingChecked(rows: PlannedSet[], standardSets: number, reps: number, repsPerSet?: number[]): PlannedSet[] {
  const checked = rows.filter((row) => row.done);
  if (checked.length === 0) return toStandard(rows, standardSets, reps, repsPerSet);
  const left = standardSets - checked.length;
  if (left <= 0) return checked;
  const unchecked = rows.filter((row) => !row.done);
  const base = unchecked.length > 0 ? unchecked : [{ ...checked[checked.length - 1], done: false, half: undefined }];
  const remainingReps = repsPerSet ? repsPerSet.slice(checked.length) : undefined;
  return [...checked, ...toStandard(base, left, reps, remainingReps).map((row) => ({ ...row, done: false }))];
}

/** "Set today's exercises to my standard": sets and reps on every picked exercise, weights untouched. */
export function setTodayToStandard(picks: string[], history: HistoryEntry[]) {
  const workout = getTodayWorkout();
  const sets = { ...workout.sets };
  // Checked sets (from the Workout screen's gear) are never changed or removed (wire diagram): they stay first,
  // and only the unchecked ones follow the standard, so the total is the standard or the checked count if higher.
  for (const id of picks) {
    const rows = rowsFor(id, history);
    // A time has no sets or reps to set (GYM-471).
    sets[id] = areTimes(rows) ? rows : standardKeepingChecked(rows, workout.standardSets, workout.standardReps, workout.standardRepsPerSet);
  }
  setTodayWorkout({ sets });
  setView({ openSet: null, stash: {} });
}

/**
 * Start workout (GYM-92, GYM-88): a workout in progress with exactly these sets, every set unchecked,
 * open on the first exercise of the Workout screen.
 */
export function startWorkout(picks: string[], history: HistoryEntry[]) {
  if (picks.length === 0) return;
  const sets: Record<string, PlannedSet[]> = { ...getTodayWorkout().sets };
  for (const id of picks) sets[id] = rowsFor(id, history).map((row) => ({ ...row, done: false }));
  setTodayWorkout({ sets, startedAt: Date.now(), currentExercise: picks[0] });
  setSession({ workoutInProgress: true });
  setView({ openSet: null, panelOpen: false });
  open(screens.workout.path);
  autoDownloads(picks);
}

/**
 * Start workout while a workout is going, "Add to my workout" (Ryan, 2026-12-08): the picks on Your workout join
 * the running workout. Sets already checked stay checked, new exercises bring the sets shown on their cards,
 * and the start time does not change. Then the Workout screen opens on the first of the `added` exercises, or where
 * the workout was left when nothing was added (GYM-387).
 */
export function addToWorkout(picks: string[], history: HistoryEntry[], added: string[]) {
  if (picks.length === 0) return;
  const sets: Record<string, PlannedSet[]> = { ...getTodayWorkout().sets };
  for (const id of picks) sets[id] = rowsFor(id, history);
  setTodayWorkout(added.length > 0 ? { sets, currentExercise: added[0] } : { sets });
  setSession({ workoutInProgress: true });
  setView({ openSet: null, panelOpen: false });
  open(screens.workout.path);
  autoDownloads(added);
}

/**
 * Start workout while a workout is going, "Start new" (Ryan, 2026-12-08): the running workout is finished and
 * saved to today's finished workouts first, the same as Finish, then a new one starts with the picks on
 * Your workout, every set unchecked. The old workout keeps the exercises that have a checked set (all of the
 * picks when nothing is checked yet), so exercises just picked for the new workout are not counted twice.
 */
export function startNewWorkout(session: Session) {
  const picks = session.pickedExercises;
  if (picks.length === 0) return;
  const today = getTodayWorkout();
  const planned: Record<string, PlannedSet[]> = {};
  const done: string[] = [];
  for (const id of picks) {
    const rows = rowsFor(id, session.history, today);
    if (rows.some((row) => row.done)) done.push(id);
    planned[id] = rows.map((row) => ({ ...row, done: false }));
  }
  finishWorkout({ ...session, pickedExercises: done.length > 0 ? done : picks }, { keepGroups: true });
  // Finish clears the picks; these are the new workout's.
  setPicked(picks);
  setTodayWorkout({ sets: planned, startedAt: Date.now(), currentExercise: picks[0] });
  setSession({ workoutInProgress: true });
  setView({ openSet: null, panelOpen: false });
  open(screens.workout.path);
  autoDownloads(picks);
}

/**
 * Use this workout (Give me a workout) while a workout is going, "Add to my workout" (GYM-327): the running workout
 * keeps its exercises and the given ones that are not in it yet go after them.
 */
export function addGivenToWorkout(given: string[], groups: string[]) {
  const session = getSession();
  const added = given.filter((id) => !session.pickedExercises.includes(id));
  const picks = [...session.pickedExercises, ...added];
  setPicked(picks);
  setSession({ selectedGroups: [...session.selectedGroups, ...groups.filter((group) => !session.selectedGroups.includes(group))] });
  addToWorkout(picks, session.history, added);
}

/** The same question, "Start new" (GYM-327): the running workout is finished and saved whole, then the given one starts. */
export function startGivenAsNew(given: string[], groups: string[]) {
  finishWorkout(getSession());
  setPicked(given);
  setSession({ selectedGroups: groups });
  startWorkout(given, getSession().history);
}
