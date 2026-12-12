/**
 * Workout settings (screen 11): the saved goal and style, and the picks on the screen before they are saved
 * (GYM-180, GYM-181, GYM-182, GYM-183, GYM-195).
 *
 * Stand-in: there is no server yet, so "saving" writes this record and counts the writes.
 * The workout_settings update call (GYM-38.3) replaces `writeSettings`. Reset on reload, like the rest of the stand-in.
 * On the web a test build can make every write fail with ?settingsFail=1, to show the "not saved" path.
 *
 * Server build (stream s8): with the switch on and someone signed in, Save calls save_workout_settings through
 * ./server.ts. The screen still answers at once: with no signal it says "Not saved: no connection" and the
 * choice waits in the sync outbox, which sends it when the signal is back; when the call itself finds no
 * connection or is refused, the note changes the same way afterwards. Opening reads the saved row (goal, style,
 * standard, use flags). With the switch off `live` is null and nothing here changes.
 */

import { useEffect, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

import { useAuth } from '@/server/auth';
import { setSession } from '@/state/session';
import { getTodayWorkout, setTodayWorkout } from '@/state/today-workout';

import { defaultGoal, defaultStyle, goalFor, standardFor, styleFor, type GoalKey, type StyleKey } from './options';

export type WorkoutSettings = {
  /** What is saved. */
  goal: GoalKey;
  style: StyleKey;
  /** What is picked on the screen right now. Kept until it is saved, so no way of leaving drops it. */
  draftGoal: GoalKey;
  draftStyle: StyleKey;
  /** A write failed and the picks above are still waiting to be saved. */
  unsaved: boolean;
  /** How many writes reached the stand-in server. A test reads it to prove one write per save. */
  writes: number;
  /** The last short message, for the screen the person lands on (GYM-98, GYM-181, GYM-182). */
  note: string;
  /**
   * Where the "Workout settings saved." note shows after Save sends the person back (Profile or the Menu):
   * that screen's path, '*' for whichever of the two comes next, '' for none. Home shows it on its own card.
   */
  noteFor: string;
  /** Test only: every write fails, as with no signal. */
  failWrites: boolean;
};

const testBuild = __DEV__ || process.env.EXPO_PUBLIC_TEST_BUILD === '1';

// The switch is read here, not through serverBuild from @/server/gate: the build inlines this exact expression, so
// with the switch off the condition is a constant and the require (with all the server code behind it) is dropped
// from the bundle. An imported constant is not folded and would keep it (check-sync.py step 4).
const live: typeof import('./server') | null =
  process.env.EXPO_PUBLIC_USE_SERVER === '1'
    ? // eslint-disable-next-line @typescript-eslint/no-require-imports
      require('./server')
    : null;

function starting(): WorkoutSettings {
  const settings: WorkoutSettings = {
    goal: defaultGoal,
    style: defaultStyle,
    draftGoal: defaultGoal,
    draftStyle: defaultStyle,
    unsaved: false,
    writes: 0,
    note: '',
    noteFor: '',
    failWrites: false,
  };
  if (testBuild && Platform.OS === 'web' && typeof window !== 'undefined') {
    const query = new URLSearchParams(window.location.search);
    if (query.get('settingsFail') === '1') settings.failWrites = true;
  }
  return settings;
}

let current: WorkoutSettings = starting();
const listeners = new Set<() => void>();

function set(change: Partial<WorkoutSettings>) {
  current = { ...current, ...change };
  listeners.forEach((listener) => listener());
}

export function getWorkoutSettings(): WorkoutSettings {
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

let loadedFor = '';

/**
 * Server build: reads the person's saved settings once per sign-in and shows them, unless picks are waiting to be
 * saved (those win). The integrator may also call it right after sign in so Home shows the goal at once.
 */
export async function loadWorkoutSettings(userId: string): Promise<void> {
  if (!live || !userId || loadedFor === userId) return;
  loadedFor = userId;
  const saved = await live.load();
  if (!saved) {
    loadedFor = '';
    return;
  }
  const editing = current.unsaved || current.draftGoal !== current.goal || current.draftStyle !== current.style;
  const goal = saved.goal ?? current.goal;
  const style = saved.style ?? current.style;
  if (!editing) set({ goal, style, draftGoal: goal, draftStyle: style });
  setSession({ goal: goalFor(editing ? current.goal : goal).inline });
  const today: Parameters<typeof setTodayWorkout>[0] = {};
  if (saved.standardSets !== null) today.standardSets = saved.standardSets;
  if (saved.standardReps !== null) today.standardReps = saved.standardReps;
  const styleStandard = standardFor(style);
  const matchesStyle =
    (saved.standardSets === null || saved.standardSets === styleStandard.standardSets) &&
    (saved.standardReps === null || saved.standardReps === styleStandard.standardReps);
  if (styleStandard.standardRepsPerSet && matchesStyle) {
    today.standardRepsPerSet = styleStandard.standardRepsPerSet;
  }
  if (saved.useLastTime !== null) today.useLastTime = saved.useLastTime;
  if (saved.useStandard !== null) today.useStandard = saved.useStandard;
  if (Object.keys(today).length) setTodayWorkout(today);
}

export function useWorkoutSettings(): WorkoutSettings {
  const auth = useAuth();
  const userId = auth.status === 'signed-in' ? auth.userId : '';
  useEffect(() => {
    if (live && userId) void loadWorkoutSettings(userId);
  }, [userId]);
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => current
  );
}

/** Save sends the person back to `path`: the saved note waits for that screen (see `noteFor`). */
export function setNoteFor(path: string) {
  if (current.noteFor !== path) set({ noteFor: path });
}

export function pickGoal(goal: GoalKey) {
  set({ draftGoal: goal });
}

export function pickStyle(style: StyleKey) {
  set({ draftStyle: style });
}

/** The screen opens on what is saved, unless an earlier write failed and its picks are still waiting. */
export function startEditing() {
  if (current.unsaved) return;
  set({ draftGoal: current.goal, draftStyle: current.style });
}

export function hasChanges(settings: WorkoutSettings = current): boolean {
  return settings.unsaved || settings.draftGoal !== settings.goal || settings.draftStyle !== settings.style;
}

export const fromNowOn = 'Your workouts are set up this way from now on.';
export const savedMessage = 'Workout settings saved.';
export const notSavedMessage = 'Not saved: no connection. Your picks are kept. Tap Save to try again.';
/** Server build: the server refused the choice (it will refuse it again until something changes). */
export const refusedMessage = 'Not saved. Your picks are kept. Tap Save to try again.';

/**
 * Saves the picked goal and style once (Save, Back or any other way of leaving, GYM-181).
 * Returns false when the write failed; the picks stay.
 * With nothing changed it writes nothing and returns true.
 */
export function saveWorkoutSettings(how: 'save' | 'leave'): boolean {
  if (!hasChanges()) {
    if (how === 'save') {
      set({ note: savedMessage });
      setSession({ todayMessage: savedMessage });
    }
    return true;
  }
  const styleChanged = current.draftStyle !== current.style;
  if (live?.isLive()) {
    // No signal: the choice waits in the outbox (sent when the signal is back) and the screen says so.
    if (!live.online()) {
      void writeLive(live, current.draftGoal, current.draftStyle, styleChanged);
      set({ unsaved: true, note: notSavedMessage });
      return false;
    }
    void writeLive(live, current.draftGoal, current.draftStyle, styleChanged);
  } else if (!writeSettings(current.draftGoal, current.draftStyle)) {
    set({ unsaved: true, note: notSavedMessage });
    return false;
  }
  const note = how === 'save' ? `${savedMessage} ${fromNowOn}` : fromNowOn;
  set({ goal: current.draftGoal, style: current.draftStyle, unsaved: false, writes: current.writes + 1, note });
  // The goal is the focus tag on Home, the account chip and the menu (GYM-195).
  // The short message shows on Home, the screen under every other one (GYM-181, GYM-182).
  setSession({ goal: goalFor(current.goal).inline, todayMessage: note });
  // A style with its own numbers fills the standard sets and reps (GYM-183). Saving the same style again
  // leaves a standard the person changed by hand alone.
  if (styleChanged) setTodayWorkout(standardFor(current.style));
  return true;
}

/**
 * Server build: sends the choice. The screen has already moved on; when the call finds no connection (the choice
 * is then in the outbox) or is refused, the picks are marked waiting and the note says so.
 */
async function writeLive(server: NonNullable<typeof live>, goal: GoalKey, style: StyleKey, styleChanged: boolean) {
  const standard = standardFor(style);
  const result = await server.save({ goal, style, styleChanged, standard: { sets: standard.standardSets, reps: standard.standardReps } });
  if (!result || result.status === 'saved') return;
  const note = result.status === 'queued' ? notSavedMessage : refusedMessage;
  if (result.status === 'refused') console.warn('Workout settings refused by the server:', result.message);
  set({ unsaved: true, draftGoal: goal, draftStyle: style, note });
}

/** Stand-in for the workout_settings update call (GYM-38.3). */
function writeSettings(goal: GoalKey, style: StyleKey): boolean {
  if (current.failWrites) return false;
  // Checks the values are ones the server would accept: one goal of five, one style of six.
  return goalFor(goal).key === goal && styleFor(style).key === style;
}

// Test builds only: lets the check script read what was saved and how many writes were made.
if (testBuild && Platform.OS === 'web' && typeof window !== 'undefined') {
  (window as unknown as { __workoutSettings: () => object }).__workoutSettings = () => {
    const { standardSets, standardReps } = getTodayWorkout();
    return { ...current, standardSets, standardReps };
  };
}

// ---- on-phone memory (GYM-257) --------------------------------------------------------------------------------
// With the server switch off, src/state/remember.ts saves the goal and style on the phone after every Save and
// puts them back when the app opens.

export function subscribeWorkoutSettings(listener: () => void): () => void {
  return subscribe(listener);
}

/**
 * Puts the saved goal and style back. It is not a Save: nothing is counted, no message shows, and today's standard
 * sets and reps are not touched (they are remembered on their own). Picks still waiting to be saved are kept.
 */
export function restoreWorkoutSettings(saved: { goal: GoalKey; style: StyleKey }) {
  const editing = hasChanges();
  set(editing ? { goal: saved.goal, style: saved.style } : { goal: saved.goal, style: saved.style, draftGoal: saved.goal, draftStyle: saved.style });
}
