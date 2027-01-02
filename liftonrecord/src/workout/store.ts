/**
 * The Workout screen's own state and actions (GYM-88, GYM-91, GYM-52, GYM-55).
 * The sets themselves live in src/state/today-workout.ts and the picks in the session; this file
 * only holds what belongs to this screen: removed sets waiting to come back, and the actions that
 * start and finish a workout. Reset on reload, like the rest of the stand-in.
 */

import { useSyncExternalStore } from 'react';

import { entryWeight } from '@/home/history';
import { exerciseById } from '@/pick/library';
import { getTodayWorkout, setsFor, setTodayWorkout, type FinishedWorkout, type LastTime, type PlannedSet, type TodayWorkout } from '@/state/today-workout';
import { getSession, setSession, type Session } from '@/state/session';

import { dayKeyAt, longDay, todayKey } from '@/home/calendar';
import { newestFirst } from '@/stats/move-day';

import { closedMessage, forgottenEnd } from './auto-close';
import { changeUnit, fromKg, lastFinished, type TakenAway } from './sets';
import { charge, clockOf, stampSets } from './times';
import { savedSetCount, stopMessage, stoppedWorkout } from './stop';

/**
 * The server adapter, in server builds only. Loaded when first used, so no import cycle. The flag is read here
 * (not `serverBuild`) so the build folds it in this file and drops the require with the switch off
 * (see src/state/today-workout.ts).
 */
function live(): typeof import('./server') | null {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return process.env.EXPO_PUBLIC_USE_SERVER === '1' ? require('./server') : null;
}

type WorkoutScreenState = {
  /** Sets taken away with One fewer set, newest last, by exercise id (GYM-91). Plus brings the newest back. */
  removed: Record<string, PlannedSet[]>;
  /** The set just taken away with Remove set, by exercise id, for its Undo (GYM-441). `last`: it also waits in `removed`. */
  taken: Record<string, (TakenAway & { last: boolean }) | undefined>;
  /** Exercises swapped out of today's workout. Their checked sets still count when the workout is finished (Ryan, 2026-12-07). */
  swappedOut: string[];
};

let current: WorkoutScreenState = { removed: {}, taken: {}, swappedOut: [] };
const listeners = new Set<() => void>();

function set(change: Partial<WorkoutScreenState>) {
  current = { ...current, ...change };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useWorkoutScreenState(): WorkoutScreenState {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => current
  );
}

export function markSwappedOut(id: string) {
  if (!current.swappedOut.includes(id)) set({ swappedOut: [...current.swappedOut, id] });
}

export function pushRemoved(id: string, row: PlannedSet) {
  set({ removed: { ...current.removed, [id]: [...(current.removed[id] ?? []), row] } });
}

export function popRemoved(id: string): PlannedSet | undefined {
  const list = current.removed[id] ?? [];
  if (list.length === 0) return undefined;
  set({ removed: { ...current.removed, [id]: list.slice(0, -1) } });
  return list[list.length - 1];
}

/** Keeps the set just taken away for Undo, or forgets it (GYM-441). */
export function keepTaken(id: string, taken?: TakenAway & { last: boolean }) {
  if (taken || current.taken[id]) set({ taken: { ...current.taken, [id]: taken } });
}

/** The sets waiting for Plus or Undo go along when an exercise is changed (GYM-463). Gives back how to undo that. */
export function moveWaitingSets(from: string, to: string): () => void {
  const before = { removed: current.removed, taken: current.taken };
  const { [from]: waiting, ...removed } = current.removed;
  set({ removed: waiting ? { ...removed, [to]: [...(removed[to] ?? []), ...waiting] } : removed, taken: { ...current.taken, [from]: undefined, [to]: undefined } });
  return () => set(before);
}

/** The exercises swapped out of the workout in progress (the server adapter keeps them in the session). */
export function getSwappedOut(): string[] {
  return current.swappedOut;
}

/**
 * Last time's numbers for an exercise, in the person's unit: from the workouts finished on this device, set by set
 * (GYM-376), else from the history (stand-in, or the server's). A render passes `finished` from useTodayWorkout().
 */
export function lastTime(session: Pick<Session, 'history'>, id: string, units: 'lb' | 'kg', finished: FinishedWorkout[] = getTodayWorkout().finished): LastTime | undefined {
  const here = lastFinished(finished, id, units);
  if (here) return here;
  const entry = session.history.find((item) => item.id === id);
  if (!entry) return undefined;
  return { sets: entry.sets, reps: entry.reps, weight: entry.unit === undefined ? fromKg(entry.kg, units) : entryWeight(entry, units) };
}

export function exerciseName(id: string): string {
  return exerciseById(id)?.name ?? id.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

/** Saves one exercise's rows. */
export function saveRows(id: string, rows: PlannedSet[]) {
  const today = getTodayWorkout();
  const checked = (list: PlannedSet[] = []) => list.filter((row) => row.done).length;
  const logged = checked(rows) > checked(today.sets[id]);
  const now = Date.now();
  const clock = logged ? clockOf(today) : null;
  setTodayWorkout({
    sets: { ...today.sets, [id]: stampSets(today.sets[id] ?? rows.map((row) => ({ ...row, done: false })), rows, now) },
    // The time since the last set of the workout is this exercise's (GYM-487).
    ...(logged ? { lastEntryAt: now, ...(clock ? { exerciseClock: charge(clock, id, now) } : {}) } : {}),
  });
}

/** The time each exercise had when the workout ends by hand. The time since the last set goes to the one that is open. */
function timesAtEnd(today: TodayWorkout, picked: string[], at: number): Record<string, number> {
  const clock = clockOf(today);
  if (!clock) return {};
  const open = today.currentExercise || picked[0];
  return picked.includes(open) ? charge(clock, open, at).ms : clock.ms;
}

/** Starts a workout in progress with every set unchecked (GYM-88). */
export function startWorkout() {
  const today = getTodayWorkout();
  const sets: Record<string, PlannedSet[]> = {};
  for (const [id, rows] of Object.entries(today.sets)) sets[id] = rows.map((row) => ({ ...row, done: false }));
  setTodayWorkout({ sets, startedAt: Date.now() });
  set({ removed: {}, taken: {}, swappedOut: [] });
  setSession({ workoutInProgress: true });
}

/**
 * Finish: the workout goes to the front of today's finished list for Stats, the flag goes off and the next
 * workout starts fresh (GYM-88). Removed sets are not counted (GYM-91). The caller opens /stats?from=finish.
 * This is the mirror of reopenWorkout (src/stats/actions.ts): every picked exercise is saved with all its
 * sets, in the order picked, so Stats can put them back.
 */
export function finishWorkout(session: Session, options: { undo?: boolean } = {}): boolean {
  // Nothing to finish unless a workout is going: never saves an empty workout (validation, GYM-88).
  if (!session.workoutInProgress) return false;
  const today = getTodayWorkout();
  const finishedAt = Date.now();
  const times = timesAtEnd(today, session.pickedExercises, finishedAt);
  const took = (id: string) => (times[id] ? { tookMs: times[id] } : {});
  const exercises: FinishedWorkout['exercises'] = session.pickedExercises.map((id) => ({
    id,
    name: exerciseName(id),
    sets: setsFor(id, lastTime(session, id, today.units, today.finished), today),
    ...took(id),
  }));
  // A swapped-out exercise adds only its checked sets, after today's picks.
  for (const id of current.swappedOut) {
    if (session.pickedExercises.includes(id)) continue;
    const done = (today.sets[id] ?? []).filter((row) => row.done);
    if (done.length > 0) exercises.push({ id, name: exerciseName(id), sets: done, swappedOut: true, ...took(id) });
  }
  const groups = Array.from(new Set(exercises.map((item) => exerciseById(item.id)?.group).filter((g): g is string => Boolean(g))));
  const workout: FinishedWorkout = { name: today.name, groups, finishedAt, ...(today.startedAt > 0 ? { startedAt: today.startedAt } : {}), exercises, units: today.units };
  // Server builds: the last state of the sets is saved and the session marked finished (GYM-92.3), before the
  // record below is cleared.
  live()?.workoutEnded('finished', { session, today, swappedOut: current.swappedOut, at: workout.finishedAt });
  // What Undo on Stats needs to put the workout back exactly as it was (Ryan, 2026-12-08).
  lastFinish = options.undo ? { workout, currentExercise: today.currentExercise, removed: current.removed, at: Date.now() } : null;
  setTodayWorkout({
    finished: newestFirst([workout, ...today.finished]),
    justFinished: workout.finishedAt,
    sets: {},
    // The name belongs to the workout that just ended; the next one starts with none (GYM-327).
    name: '',
    currentExercise: '',
    startedAt: 0,
  });
  set({ removed: {}, taken: {}, swappedOut: [] });
  // The picks belonged to this workout: the next one starts with nothing selected (Ryan, 2026-12-22, GYM-341).
  setSession({ workoutInProgress: false, pickedExercises: [], pickedToday: {} });
  return true;
}

/**
 * Stop workout (GYM-92.2): Stop workout on Home, "Stop it and pick new exercises" on Home's Next bar, and
 * "Finish it now" on the Unfinished workout card (`how: 'finished'`). The sets already checked off go to the
 * front of today's finished list for Stats (only the checked ones; nothing is saved when none were checked), the
 * workout in progress ends and Home shows `message`. The muscle groups stay as they were, so Home keeps the
 * groups selected; the picked exercises are cleared, as after Finish (GYM-341). Returns how many checked sets were saved.
 */
export function stopWorkout(session: Session, options: { how?: 'stopped' | 'finished'; at?: number; message?: (saved: number) => string } = {}): number {
  const how = options.how ?? 'stopped';
  // Nothing to stop unless a workout is going or one from an earlier day is still open.
  if (!session.workoutInProgress && !session.unfinishedEarlier) return 0;
  const today = getTodayWorkout();
  const at = options.at ?? Date.now();
  const workout = stoppedWorkout({
    sets: today.sets,
    picked: session.pickedExercises,
    swappedOut: current.swappedOut,
    name: today.name,
    startedAt: today.startedAt,
    at,
    how,
    nameOf: exerciseName,
    groupOf: (id) => exerciseById(id)?.group,
    units: today.units,
    // One that closed by itself ends at a guess, so nothing is counted after its last set (GYM-462).
    times: options.at === undefined ? timesAtEnd(today, session.pickedExercises, at) : (clockOf(today)?.ms ?? {}),
  });
  const saved = savedSetCount(workout);
  // Server builds: the last state of the sets is saved and the session marked stopped (or finished), before the
  // record below is cleared, so the adapter's own "flag went off" branch finds no session to end twice.
  live()?.workoutEnded(how, { session, today, swappedOut: current.swappedOut, at });
  lastFinish = null;
  setTodayWorkout({
    finished: workout ? newestFirst([workout, ...today.finished]) : today.finished,
    sets: {},
    // The name belongs to the workout that just ended; the next one starts with none (GYM-327).
    name: '',
    currentExercise: '',
    startedAt: 0,
  });
  set({ removed: {}, taken: {}, swappedOut: [] });
  setSession({ workoutInProgress: false, pickedExercises: [], pickedToday: {}, unfinishedEarlier: false, resumeOrStopAsk: false, todayMessage: options.message?.(saved) ?? stopMessage(how, saved) });
  return saved;
}

/**
 * Closes a workout left open for longer than 8 hours (GYM-462): its checked sets are saved, on the day they were done.
 * True when it closed one. Not on server builds: there a workout from an earlier day has its own card on Home (GYM-93).
 */
export function closeForgotten(now: number = Date.now()): boolean {
  const session = getSession();
  if (process.env.EXPO_PUBLIC_USE_SERVER === '1' || !session.workoutInProgress) return false;
  const today = getTodayWorkout();
  const ids = [...session.pickedExercises, ...current.swappedOut.filter((id) => !session.pickedExercises.includes(id))];
  const checkedSets = ids.reduce((sum, id) => sum + (today.sets[id] ?? []).filter((row) => row.done).length, 0);
  const end = forgottenEnd({ startedAt: today.startedAt, lastEntryAt: today.lastEntryAt, reopened: today.reopened, checkedSets }, now);
  if (end === null) return false;
  stopWorkout(session, { how: 'finished', at: end, message: (saved) => closedMessage(saved, longDay(dayKeyAt(end), todayKey(now))) });
  return true;
}

/**
 * Finish undo (Ryan, 2026-12-08): after a Finish from the Workout screen, Stats offers "Workout finished. Undo"
 * for about 8 seconds and until the person leaves Stats. This keeps what Finish saved and what it cleared
 * (the open exercise and the sets waiting from One fewer set), so Undo can put the workout back as it was.
 */
export type FinishUndo = { workout: FinishedWorkout; currentExercise: string; removed: Record<string, PlannedSet[]>; at: number };

let lastFinish: FinishUndo | null = null;

/** Server builds: a finished workout that is not to be saved is removed there too. */
export function discardOnServer(workout: FinishedWorkout) {
  if (workout.startedAt) live()?.workoutDiscarded(workout.startedAt);
}

/**
 * Names a finished workout (GYM-344). The name is part of the workout itself, so Home, the calendar and Save as a
 * workout all read the same one, and Reopen workout keeps it.
 */
export function renameFinished(workout: FinishedWorkout, name: string) {
  const today = getTodayWorkout();
  if (!today.finished.includes(workout) || workout.name === name) return;
  replaceFinished(workout, { ...workout, name });
  if (workout.startedAt) live()?.workoutRenamed(workout.startedAt, name);
}

/** Puts a changed copy of a finished workout in place of the old one, on its own day in the list. */
export function replaceFinished(workout: FinishedWorkout, next: FinishedWorkout) {
  const today = getTodayWorkout();
  // Back to the workout checks that it holds the same workout as the list.
  if (lastFinish?.workout === workout) lastFinish = { ...lastFinish, workout: next };
  setTodayWorkout({
    finished: newestFirst(today.finished.map((item) => (item === workout ? next : item))),
    ...(today.justFinished === workout.finishedAt ? { justFinished: next.finishedAt } : {}),
  });
}

/** How long Undo stays on Stats after Finish, in milliseconds. */
export const undoMs = 8000;

export function getFinishUndo(): FinishUndo | null {
  return lastFinish;
}

export function clearFinishUndo() {
  lastFinish = null;
}

/** Undo puts back the sets waiting from One fewer set, which Finish cleared. */
export function restoreRemoved(removed: Record<string, PlannedSet[]>) {
  set({ removed });
}

/** A typed set count forgets the sets waiting from One fewer set (Ryan, 2026-12-07). */
export function clearRemoved(id: string) {
  if (current.removed[id]?.length) set({ removed: { ...current.removed, [id]: [] } });
}

/**
 * Pounds or kilos on Profile (GYM-432, GYM-202). A finished workout keeps the numbers as they were typed and now also
 * their unit, so it shows converted and switching back shows the first numbers again. The workout being logged is
 * changed to the new unit, so the numbers in its boxes stay the same weight.
 */
export function switchUnits(next: 'lb' | 'kg') {
  const today = getTodayWorkout();
  const from = today.units;
  if (next === from) return;
  const one = (row: PlannedSet): PlannedSet => ({ ...row, weight: changeUnit(row.weight, from, next) });
  const change = (all: Record<string, PlannedSet[]>) => Object.fromEntries(Object.entries(all).map(([id, rows]) => [id, rows.map(one)]));
  const taken = Object.fromEntries(Object.entries(current.taken).flatMap(([id, away]) => (away ? [[id, { ...away, row: one(away.row) }]] : [])));
  set({ removed: change(current.removed), taken });
  setTodayWorkout({ units: next, sets: change(today.sets), finished: today.finished.map((workout) => (workout.units ? workout : { ...workout, units: from })) });
}
