/**
 * Everything you set is remembered on the phone (GYM-257, GYM-258). Ryan, 2026-12-09: "we should save what I've
 * done previously on the phone"; 2026-12-12: "the ability to remember what I set."
 *
 * With the server switch off (the default, and how the app runs in Expo Go) the stores were kept in memory only and
 * started again on every reload. This file saves them in the local store that already exists (src/sync/store: the
 * expo-sqlite database on phones, localStorage on the web) after every change, and puts them back when the app opens,
 * before the first screen is drawn:
 *
 *   - today's ticked muscle groups and picked exercises, in the order picked
 *   - every set's weight, reps and check mark, the workout's name, the open exercise, and the workout in progress
 *   - finished and stopped workouts (Stats, the calendar and the history read them), one row each
 *   - "last time" for each exercise, worked out from those workouts, so the next workout starts from them
 *   - starred exercises and muscle groups
 *   - Workout settings (goal, style, the Push Pull Legs tags), the standard sets and reps, and the unit (lb or kg)
 *   - Stats notes and Save as a workout marks, and the Saved workouts list
 *
 * The stores themselves are unchanged: this file reads them through their own get and subscribe functions and fills
 * them through their own setters. Adding another store later is one more block in `slices` below.
 *
 * Coming back to a workout (GYM-258): a workout in progress that was started today is in progress again when the app
 * opens, and the root layout opens the Workout screen straight away. One started on an earlier day shows Home's
 * Unfinished workout card (Resume workout, Finish it now), the same rule the server build uses (GYM-93).
 *
 * A new day (Ryan, 2026-12-12, "Clear picks each new day"): today's ticked muscle groups, picked exercises and
 * their planned sets clear on a new local day, so he picks again. History, last time's numbers, stars and settings
 * stay. A workout still open from an earlier day keeps its picks until Home's Unfinished workout card is answered:
 * Resume workout makes them today's, Finish it now saves the checked sets and then clears them. Checked when the app
 * opens, when it comes back to the front, and when an older unfinished workout is closed.
 *
 * Server builds (EXPO_PUBLIC_USE_SERVER=1) are untouched: nothing here runs, and the sync engine keeps the local
 * store to itself.
 *
 * Test builds on the web: the check scripts load many pages in one browser and count on every load starting fresh.
 * So when a test build is driven by a test tool (navigator.webdriver), nothing is read or saved unless the address
 * asks for it with ?remember=1 (kept for that tab; ?remember=0 turns it off again). A person's own browser, and
 * every phone, always remembers.
 */

import { useSyncExternalStore } from 'react';
import { AppState, Platform } from 'react-native';

import type { HistoryEntry } from '@/home/history';
import { setPicked } from '@/pick/picks';
import { getSaved, restoreSavedStore, subscribeSaved } from '@/pick/saved/saved-store';
import { getStats, setStats, subscribeStats } from '@/stats/store';
import {
  localDay,
  mergeHistory,
  openPhoneMemory,
  phoneHistory,
  picksExpired,
  reopenPlan,
  type Loaded,
  type PhoneMemory,
  type RememberedFinished,
  type SliceKey,
  type Units,
} from '@/sync/remember';
import { goalFor, goals, styles, type GoalKey, type StyleKey } from '@/workout-settings/options';
import { getWorkoutSettings, restoreWorkoutSettings, subscribeWorkoutSettings } from '@/workout-settings/store';
import { clearFinishUndo, getWorkoutScreenState, restoreWorkoutScreenState, subscribeWorkoutScreenState } from '@/workout/store';

import { getSession, setSession, subscribeSession } from './session';
import { getTodayWorkout, setTodayWorkout, subscribeTodayWorkout, type FinishedWorkout, type TodayWorkout } from './today-workout';

const testBuild = __DEV__ || process.env.EXPO_PUBLIC_TEST_BUILD === '1';

/** True when this run should read and save on the phone. Decided once, as the app starts. */
function wanted(): boolean {
  // Server builds keep their own path (the sync engine and the server), exactly as before.
  if (process.env.EXPO_PUBLIC_USE_SERVER === '1') return false;
  if (Platform.OS !== 'web') return true;
  // The static page render during a web export has no browser and nothing to remember.
  if (typeof window === 'undefined') return false;
  if (!testBuild) return true;
  let asked: string | null = null;
  try {
    asked = new URLSearchParams(window.location.search).get('remember');
    if (asked === '1' || asked === '0') window.sessionStorage.setItem('gymbro.remember', asked);
    else asked = window.sessionStorage.getItem('gymbro.remember');
  } catch {
    // No session storage (a locked-down browser): the address alone decides.
  }
  if (asked === '1') return true;
  if (asked === '0') return false;
  return (window.navigator as { webdriver?: boolean }).webdriver !== true;
}

type Stage = 'off' | 'loading' | 'ready';

let stage: Stage = 'off';
let memory: PhoneMemory | null = null;
let loaded: Loaded | null = null;
let returnToWorkout = false;
const readyListeners = new Set<() => void>();

/** The history lines that were there before this phone's own (the stand-in examples, or none). */
let baseHistory: HistoryEntry[] = [];
/** The unit each finished workout's weights were typed in, by the moment it was finished. */
const unitByWorkout = new Map<number, Units>();
/** The local day the workout in progress was started or last resumed on. */
let workoutDay = '';
/** The local day today's picks were last made or used on (Ryan, 2026-12-12: they clear on a new day). */
let picksDay = '';
/** What the picks were at the last save, to see whether a press changed them. */
let lastPicks: unknown[] = [];
/** A workout was open (in progress, or unfinished from an earlier day) at the last save. */
let lastOpen = false;
/** Yesterday's picks were cleared while the app opened: the cleared records are saved once it is ready. */
let clearedOnOpen = false;

function unitOf(workout: FinishedWorkout): Units {
  return unitByWorkout.get(workout.finishedAt) ?? getTodayWorkout().units;
}

// ---- what is saved --------------------------------------------------------------------------------------------------

function sessionPart() {
  const s = getSession();
  return {
    selectedGroups: s.selectedGroups,
    starredGroups: s.starredGroups,
    starredExercises: s.starredExercises,
    pickedExercises: s.pickedExercises,
    workoutInProgress: s.workoutInProgress,
    unfinishedEarlier: s.unfinishedEarlier,
    workoutDay,
    picksDay,
    showPplTags: s.showPplTags,
    plannedDays: s.plannedDays,
    coachOpened: s.coachOpened,
  };
}

function todayPart() {
  // Everything but the finished list, which has its own table (one row per workout).
  const { finished: _finished, ...rest } = getTodayWorkout();
  return rest;
}

function workoutScreenPart() {
  const { removed, swappedOut } = getWorkoutScreenState();
  return { removed, swappedOut };
}

function settingsPart() {
  const { goal, style } = getWorkoutSettings();
  return { goal, style };
}

function statsPart() {
  const { saved, savedAs, closed } = getStats();
  return { saved, savedAs, closed };
}

function savedWorkoutsPart() {
  const { saved, coachWorkout, removed, lastDone } = getSaved();
  return { saved, coachWorkout, removed, lastDone };
}

/** One saved record: its key in the local store, and what it holds right now. */
const slices: { key: SliceKey; part: () => Record<string, unknown> }[] = [
  { key: 'today', part: todayPart },
  { key: 'workout_screen', part: workoutScreenPart },
  { key: 'session', part: sessionPart },
  { key: 'settings', part: settingsPart },
  { key: 'stats', part: statsPart },
  { key: 'saved_workouts', part: savedWorkoutsPart },
];

const lastSaved = new Map<SliceKey, Record<string, unknown>>();
let lastFinished: FinishedWorkout[] | null = null;
let lastInProgress = false;

function same(a: Record<string, unknown> | undefined, b: Record<string, unknown>): boolean {
  if (!a) return false;
  const keys = Object.keys(b);
  return keys.length === Object.keys(a).length && keys.every((key) => a[key] === b[key]);
}

// ---- saving ---------------------------------------------------------------------------------------------------------

let flushAsked = false;

/** A store changed: save what changed, once, right after the press that changed it has finished. */
function changed() {
  if (flushAsked) return;
  flushAsked = true;
  void Promise.resolve().then(flush);
}

function flush() {
  flushAsked = false;
  if (!memory || erasing) return;
  const session = getSession();
  const today = localDay();
  const open = session.workoutInProgress || session.unfinishedEarlier;
  // An older unfinished workout was just closed with Finish it now (it was never resumed today).
  const closedOlder = lastOpen && !open && !lastInProgress;
  const picks = picksNow();
  const picksChanged = picks.some((value, index) => value !== lastPicks[index]);
  if (closedOlder && picksExpired({ picksDay, today, workoutOpen: false })) {
    // Its checked sets are saved; its picks were yesterday's, so they clear now (this press saves again after).
    clearPicks();
  } else if (session.workoutInProgress || lastInProgress || picksChanged) {
    // Picked, changed or trained with today (finishing counts too): they are today's picks.
    picksDay = today;
  }
  lastPicks = picksNow();
  lastOpen = open;
  // The day a workout starts (or is resumed) is kept, so the next open can tell today's workout from an older one.
  if (session.workoutInProgress && !lastInProgress) workoutDay = today;
  if (!session.workoutInProgress && !session.unfinishedEarlier) workoutDay = '';
  lastInProgress = session.workoutInProgress;

  // Finished workouts first: if the app closes halfway through a Finish, the workout is in the finished list and
  // the next open clears the copy still marked in progress (reopenPlan), so it is never saved twice.
  const finished = getTodayWorkout().finished;
  if (finished !== lastFinished) {
    const units = getTodayWorkout().units;
    for (const workout of finished) if (!unitByWorkout.has(workout.finishedAt)) unitByWorkout.set(workout.finishedAt, units);
    memory.saveFinished(finished, unitOf);
    lastFinished = finished;
    showHistory(finished);
  }
  for (const slice of slices) {
    const part = slice.part();
    if (same(lastSaved.get(slice.key), part)) continue;
    lastSaved.set(slice.key, part);
    memory.saveSlice(slice.key, part);
  }
}

/** Today's picks: the ticked groups, the picked exercises, their planned sets and the workout's name. */
function picksNow(): unknown[] {
  const today = getTodayWorkout();
  const session = getSession();
  return [session.selectedGroups, session.pickedExercises, today.sets, today.name, today.currentExercise];
}

/**
 * Clears today's picks (Ryan, 2026-12-12: "Clear picks each new day"): the ticked muscle groups, the picked
 * exercises and their planned sets, the workout's name and the open exercise. History, last time's numbers, stars,
 * settings and saved workouts stay.
 */
function clearPicks() {
  picksDay = localDay();
  if (stage === 'loading') clearedOnOpen = true;
  setPicked([]);
  setSession({ selectedGroups: [], pickStep: 'groups', pickStepLeft: 'groups', addExercisesAsk: false });
  setTodayWorkout({ sets: {}, name: '', currentExercise: '' });
  restoreWorkoutScreenState({ removed: {}, swappedOut: [] });
}

/** On opening, or coming back to the front: yesterday's picks clear unless a workout is still open. */
function clearPicksIfNewDay() {
  const session = getSession();
  const workoutOpen = session.workoutInProgress || session.unfinishedEarlier;
  if (picksExpired({ picksDay, today: localDay(), workoutOpen })) clearPicks();
}

/** "Last time" for every exercise done on this phone, in front of the lines that were there before. */
function showHistory(finished: readonly FinishedWorkout[]) {
  setSession({ history: mergeHistory(phoneHistory(finished, unitOf, localDay()), baseHistory) });
}

// ---- opening --------------------------------------------------------------------------------------------------------

function isGoal(key: string): key is GoalKey {
  return goals.some((goal) => goal.key === key);
}
function isStyle(key: string): key is StyleKey {
  return styles.some((style) => style.key === key);
}

/**
 * Puts what was saved back into the stores.
 * `keep`: records the person already changed in this run while the phone's storage was slow to answer (see start):
 * those keep what is on screen and are saved over the old copy. `runFinished`: workouts finished in this run before
 * the storage answered; they are added to the saved ones, never in place of them.
 */
function fill(saved: Loaded, keep: ReadonlySet<SliceKey> = new Set(), runFinished: readonly FinishedWorkout[] = []) {
  baseHistory = getSession().history.filter((line) => !line.onPhone);
  if (saved.status !== 'loaded') return;

  const savedFinished: FinishedWorkout[] = saved.finished.map((workout: RememberedFinished) => {
    const { unit, ...plain } = workout;
    if (unit) unitByWorkout.set(plain.finishedAt, unit);
    return plain;
  });
  // One workout per finish moment, even if the storage holds a copy under another row id.
  savedFinished.splice(0, savedFinished.length, ...new Map(savedFinished.map((workout) => [workout.finishedAt, workout] as const)).values());
  const savedAt = new Set(savedFinished.map((workout) => workout.finishedAt));
  const finished = [...savedFinished, ...runFinished.filter((workout) => !savedAt.has(workout.finishedAt))].sort((a, b) => b.finishedAt - a.finishedAt);

  if (keep.has('today') || keep.has('session')) {
    // The workout on screen is the person's newer one: only the finished list is joined.
    if (finished.length > 0) setTodayWorkout({ finished });
    fillRest(saved, keep);
    if (finished.length > 0) showHistory(finished);
    return;
  }

  const today: Partial<TodayWorkout> = { ...(saved.today ?? {}) };
  if (finished.length > 0) today.finished = finished;

  const session = saved.session;
  const plan = reopenPlan({
    workoutInProgress: session?.workoutInProgress ?? false,
    unfinishedEarlier: session?.unfinishedEarlier ?? false,
    workoutDay: session?.workoutDay ?? '',
    startedAt: today.startedAt ?? 0,
    finishedStarts: finished.map((workout) => workout.startedAt),
    today: localDay(),
    dayOf: localDay,
  });
  if (plan.clearWorkout) {
    today.sets = {};
    today.currentExercise = '';
    today.startedAt = 0;
  }
  setTodayWorkout(today);

  if (saved.workoutScreen && !plan.clearWorkout && !keep.has('workout_screen')) restoreWorkoutScreenState(saved.workoutScreen);

  if (session) {
    workoutDay = plan.workoutInProgress || plan.unfinishedEarlier ? session.workoutDay : '';
    picksDay = session.picksDay;
    setSession({
      selectedGroups: session.selectedGroups,
      starredGroups: session.starredGroups,
      starredExercises: session.starredExercises,
      showPplTags: session.showPplTags,
      plannedDays: session.plannedDays,
      coachOpened: session.coachOpened,
      workoutInProgress: plan.workoutInProgress,
      unfinishedEarlier: plan.unfinishedEarlier,
    });
    // Also sets how many are picked in each muscle group, which Home's Today card reads.
    setPicked(session.pickedExercises);
  }
  // Only while the app opens: a late answer never moves the person to another screen.
  if (stage === 'loading') returnToWorkout = plan.returnToWorkout;

  fillRest(saved, keep);
  if (finished.length > 0) showHistory(finished);
  // Yesterday's picks clear, unless the workout they belong to is still open.
  clearPicksIfNewDay();
}

/** Workout settings, Stats notes and Saved workouts, each unless the person changed it in this run already. */
function fillRest(saved: Loaded, keep: ReadonlySet<SliceKey>) {
  if (!keep.has('settings') && saved.settings && isGoal(saved.settings.goal) && isStyle(saved.settings.style)) {
    restoreWorkoutSettings({ goal: saved.settings.goal, style: saved.settings.style });
    setSession({ goal: goalFor(saved.settings.goal).inline });
  }
  if (!keep.has('stats') && saved.stats) setStats(saved.stats);
  if (!keep.has('saved_workouts') && saved.savedWorkouts) restoreSavedStore(saved.savedWorkouts);
}

// ---- a fresh start ----------------------------------------------------------------------------------------------------

/** What every remembered store held when the app first loaded, before anything saved was read: a fresh start. */
const freshStart = (() => {
  const session = getSession();
  const settings = getWorkoutSettings();
  return {
    session: { ...sessionPart(), pickedToday: session.pickedToday, history: session.history, goal: session.goal },
    today: getTodayWorkout(),
    workoutScreen: workoutScreenPart(),
    settings: { goal: settings.goal, style: settings.style },
    stats: statsPart(),
    saved: savedWorkoutsPart(),
  };
})();

let erasing = false;

/**
 * Erase everything on this phone (Settings, Ryan 2026-12-12): removes the workouts, history, stars and settings
 * saved on this phone and puts every remembered store back to how a fresh install starts. The caller then opens
 * Home. Only with the server switch off (server builds keep their own local store). Resolves false, and changes
 * nothing, when the phone's storage could not be erased.
 */
export async function eraseEverything(): Promise<boolean> {
  erasing = true;
  try {
    // The storage first: when it cannot be emptied, nothing changes on screen either, and the caller says so.
    const erased = await eraseStorage();
    if (!erased) return false;
    const fresh = freshStart;
    unitByWorkout.clear();
    baseHistory = fresh.session.history.filter((line) => !line.onPhone);
    workoutDay = '';
    picksDay = localDay();
    clearFinishUndo();
    const { workoutDay: _day, picksDay: _picks, ...session } = fresh.session;
    setSession({
      ...session,
      unfinishedEarlier: false,
      workoutInProgress: false,
      todayMessage: '',
      addExercisesAsk: false,
      resumeOrStopAsk: false,
      pickStep: 'groups',
      pickStepLeft: 'groups',
      openedExercise: '',
      searchText: '',
    });
    setTodayWorkout(fresh.today);
    restoreWorkoutScreenState(fresh.workoutScreen);
    restoreWorkoutSettings(fresh.settings);
    setStats(fresh.stats);
    restoreSavedStore(fresh.saved);
    // The fresh start is not written back: the phone stays empty until the next change.
    for (const slice of slices) lastSaved.set(slice.key, slice.part());
    lastFinished = getTodayWorkout().finished;
    lastPicks = picksNow();
    lastInProgress = false;
    lastOpen = false;
    return erased;
  } finally {
    erasing = false;
  }
}

/**
 * Empties the phone's storage. True only when it really was emptied, or when this run never uses it (a test build
 * driven by a test tool, where nothing is saved). A storage still waiting to answer gets a few more seconds; one that
 * could not be opened is tried once more. Never says "erased" when nothing was (validation of GYM-257.1).
 */
async function eraseStorage(): Promise<boolean> {
  if (stage === 'off') return true;
  if (!memory && lateLoad) await Promise.race([lateLoad, new Promise((resolve) => setTimeout(resolve, LOAD_LIMIT_MS))]);
  if (memory) return memory.erase();
  if (lateLoad) return false;
  const again = openAndLoad();
  if (!again.opened) return false;
  const found = await Promise.race([again.loading, new Promise<null>((resolve) => setTimeout(() => resolve(null), LOAD_LIMIT_MS))]);
  if (!found) return false;
  startSaving(again.opened, found);
  setSaveTrouble(false);
  return again.opened.erase();
}

/** The unit a finished workout's weights were typed in (Home's Last session card converts with it). */
export function finishedUnit(workout: FinishedWorkout): Units {
  return unitOf(workout);
}

/** The Erase everything on this phone button shows only with the server switch off. */
export const canEraseOnPhone = process.env.EXPO_PUBLIC_USE_SERVER !== '1';

/** The longest the splash waits for the phone's storage. Reading takes a few hundredths of a second. */
const LOAD_LIMIT_MS = 5000;

/**
 * Test builds only: ?rememberDelay=7000 makes the storage answer that many milliseconds late, and ?rememberFail=1
 * makes it never answer, so check-remember.py can prove the slow and the broken cases. Never in a release build.
 */
function testStorageTrouble(): { delay: number; fail: boolean } {
  if (!testBuild || Platform.OS !== 'web' || typeof window === 'undefined') return { delay: 0, fail: false };
  try {
    const query = new URLSearchParams(window.location.search);
    // ?rememberFail=1 holds for the tab, so a check can open another screen of the same broken run.
    if (query.get('rememberFail') === '1') window.sessionStorage.setItem('gymbro.rememberFail', '1');
    const fail = query.get('rememberFail') === '1' || window.sessionStorage.getItem('gymbro.rememberFail') === '1';
    return { delay: Math.max(0, Number(query.get('rememberDelay')) || 0), fail };
  } catch {
    return { delay: 0, fail: false };
  }
}

/** Opens the phone's storage and reads it. Never throws: a storage that cannot be opened never answers (null). */
function openAndLoad(): { opened: PhoneMemory | null; loading: Promise<Loaded | null> } {
  const trouble = testStorageTrouble();
  if (trouble.fail) return { opened: null, loading: new Promise<null>(() => {}) };
  try {
    const opened = openPhoneMemory();
    const read = opened.load();
    const loading = trouble.delay > 0 ? new Promise<Loaded>((resolve) => setTimeout(() => void read.then(resolve), trouble.delay)) : read;
    return { opened, loading };
  } catch (error) {
    console.warn('[remember] could not open the storage on this phone', error);
    return { opened: null, loading: Promise.resolve(null) };
  }
}

/** A read still waiting for the storage after the app opened (see start). */
let lateLoad: Promise<void> | null = null;

/** The storage was read: from now on every change is saved. */
function startSaving(opened: PhoneMemory, found: Loaded) {
  memory = opened;
  loaded = found;
  for (const problem of found.problems) console.warn('[remember]', problem);
}

/**
 * The storage answered after the app had already opened (it took longer than LOAD_LIMIT_MS). What was saved is put
 * back, except the records the person changed meanwhile: those keep what is on screen and are saved, and workouts
 * finished meanwhile are added to the saved ones. Nothing saved is written over without having been read first.
 */
function arrivedLate(opened: PhoneMemory, found: Loaded) {
  startSaving(opened, found);
  const keep = new Set<SliceKey>(slices.filter((slice) => !same(lastSaved.get(slice.key), slice.part())).map((slice) => slice.key));
  const runFinished = getTodayWorkout().finished === lastFinished ? [] : getTodayWorkout().finished;
  if (!erasing) fill(found, keep, runFinished);
  // Saved from here on: the records kept from this run, and the workouts finished in it, are written now.
  for (const slice of slices) if (!keep.has(slice.key)) lastSaved.set(slice.key, slice.part());
  lastFinished = runFinished.length > 0 ? null : getTodayWorkout().finished;
  lastPicks = picksNow();
  setSaveTrouble(false);
  changed();
}

async function start() {
  stage = 'loading';
  const { opened, loading } = openAndLoad();
  const found = await Promise.race([loading, new Promise<'late'>((resolve) => setTimeout(() => resolve('late'), LOAD_LIMIT_MS))]);
  if (found === 'late' && opened) {
    // The storage did not answer in time. The app opens anyway and keeps asking in the background; nothing is saved
    // until it answers, so whatever is on the phone is never written over unread. A small notice says so meanwhile.
    console.warn('[remember] the phone storage did not answer in time; saving starts once it answers');
    setSaveTrouble(true);
    lateLoad = loading.then((late) => {
      lateLoad = null;
      if (late) arrivedLate(opened, late);
    });
  } else if (found && found !== 'late' && opened) {
    startSaving(opened, found);
    fill(found);
  } else {
    // The storage cannot be opened: the app runs in memory, as it did before, and says it cannot save.
    setSaveTrouble(true);
  }
  // What is in the stores now is what is on the phone: only later changes are written. When yesterday's picks
  // were cleared on opening, the records holding them are not on the phone yet, so they are written once.
  const clearedKeys: SliceKey[] = ['today', 'workout_screen', 'session'];
  for (const slice of slices) if (!(clearedOnOpen && clearedKeys.includes(slice.key))) lastSaved.set(slice.key, slice.part());
  lastFinished = getTodayWorkout().finished;
  lastInProgress = getSession().workoutInProgress;
  lastOpen = lastInProgress || getSession().unfinishedEarlier;
  lastPicks = picksNow();
  if (lastInProgress && !workoutDay) workoutDay = localDay();
  if (!picksDay) picksDay = localDay();
  subscribeSession(changed);
  subscribeTodayWorkout(changed);
  subscribeWorkoutScreenState(changed);
  subscribeWorkoutSettings(changed);
  subscribeStats(changed);
  subscribeSaved(changed);
  // A phone often keeps the app in the background overnight: coming back to the front on a new day clears too.
  AppState.addEventListener('change', (next) => {
    if (next === 'active' && memory) clearPicksIfNewDay();
  });
  stage = 'ready';
  if (clearedOnOpen) changed();
  readyListeners.forEach((listener) => listener());
}

// ---- when the phone cannot save ---------------------------------------------------------------------------------------

let saveTrouble = false;
const troubleListeners = new Set<() => void>();

function setSaveTrouble(next: boolean) {
  if (saveTrouble === next) return;
  saveTrouble = next;
  troubleListeners.forEach((listener) => listener());
}

/** True while this phone's storage is not answering, so nothing is being saved (Home shows a small notice). */
export function useSaveTrouble(): boolean {
  return useSyncExternalStore(
    (listener) => {
      troubleListeners.add(listener);
      return () => {
        troubleListeners.delete(listener);
      };
    },
    () => saveTrouble,
    () => false
  );
}

if (wanted()) void start();

// ---- for the app ----------------------------------------------------------------------------------------------------

function subscribeReady(listener: () => void) {
  readyListeners.add(listener);
  return () => {
    readyListeners.delete(listener);
  };
}

/**
 * False only while what was saved on the phone is still being read at start. The root layout keeps the splash up
 * meanwhile, so no screen is drawn with the starting values and then changes. Always true in a server build.
 */
export function useRememberReady(): boolean {
  return useSyncExternalStore(
    subscribeReady,
    () => stage !== 'loading',
    // The static web render has nothing to wait for.
    () => true
  );
}

/**
 * GYM-258: true once, when the app has just opened with a workout from today still in progress and is showing
 * Home. The root layout then opens the Workout screen. A web page reloaded on another screen stays on that screen.
 */
export function takeReturnToWorkout(pathname: string): boolean {
  if (!returnToWorkout) return false;
  returnToWorkout = false;
  return pathname === '/' && getSession().workoutInProgress;
}

/**
 * How remembering is going, for a developer screen or a bug report: whether it is on, what was found at start,
 * and how many saves worked or failed.
 */
export function rememberReport() {
  return {
    on: stage !== 'off',
    stage,
    found: loaded ? { status: loaded.status, version: loaded.version, problems: loaded.problems, finishedWorkouts: loaded.finished.length } : null,
    saves: memory?.status() ?? null,
  };
}

/** Removes everything saved on this phone by this file. The stores keep what they show until the next reload. */
export async function forgetEverything(): Promise<void> {
  await memory?.forget();
  lastSaved.clear();
  lastFinished = null;
}

// Test builds only: lets scripts/check-remember.py wait for the writes and read what happened at start.
if (testBuild && Platform.OS === 'web' && typeof window !== 'undefined') {
  (window as unknown as { __remember: object }).__remember = {
    on: () => stage !== 'off',
    stage: () => stage,
    loaded: () => (loaded ? { status: loaded.status, version: loaded.version, problems: loaded.problems, finished: loaded.finished.length } : null),
    status: () => memory?.status() ?? null,
    idle: () => memory?.idle() ?? Promise.resolve(),
    state: () => ({ session: sessionPart(), today: getTodayWorkout(), workoutScreen: workoutScreenPart(), settings: settingsPart(), stats: statsPart(), saved: savedWorkoutsPart(), history: getSession().history }),
    forget: forgetEverything,
  };
}
