/**
 * Keep the screen awake during a workout (Ryan, 2026-12-12, with faster logging GYM-916): while a workout is in
 * progress the phone does not dim or lock, so the next set is one tap away. Workout settings has the switch
 * (on by default); with it off, or with no workout in progress, the phone sleeps as normal.
 *
 * Uses expo-keep-awake. On the web it asks the browser's Screen Wake Lock, which some browsers do not have or
 * refuse (a hidden tab, battery saver); the app then simply carries on, and the screen sleeps as normal.
 */

import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { useSession } from '@/state/session';
import { useWorkoutSettings } from '@/workout-settings/store';

/** One tag for the workout, so nothing else that keeps the screen awake is switched off with it. */
const TAG = 'gym-workout';

/** The rule: awake only while a workout is in progress and the setting is on. */
export function wantsScreenAwake(workoutInProgress: boolean, setting: boolean): boolean {
  return workoutInProgress && setting;
}

const testBuild = __DEV__ || process.env.EXPO_PUBLIC_TEST_BUILD === '1';
let wanted = false;

// Test builds only: lets a check script read whether the app is asking for the screen to stay awake.
if (testBuild && typeof window !== 'undefined') {
  (window as unknown as { __keepAwake?: () => boolean }).__keepAwake = () => wanted;
}

// One request at a time, in order: a switch-off that comes before the switch-on has finished waits for it, so the
// screen is never left awake by a late answer. A refusal (no wake lock in this browser, a hidden tab, battery
// saver) is not an error for the person: the screen just sleeps as normal.
let queue: Promise<void> = Promise.resolve();
function ask(awake: boolean) {
  queue = queue.then(() => (awake ? activateKeepAwakeAsync(TAG) : deactivateKeepAwake(TAG))).catch(() => {});
}

/** Mounted once for the whole app (src/shell/shell.tsx), so it holds on every screen during a workout. */
export function useKeepAwakeDuringWorkout() {
  const session = useSession();
  const { keepScreenAwake } = useWorkoutSettings();
  const on = wantsScreenAwake(session.workoutInProgress, keepScreenAwake);
  useEffect(() => {
    wanted = on;
    if (!on) return;
    ask(true);
    // A browser lets go of the wake lock when the tab is hidden; ask again when the person comes back.
    const back = () => {
      if (document.visibilityState === 'visible') ask(true);
    };
    const web = Platform.OS === 'web' && typeof document !== 'undefined';
    if (web) document.addEventListener('visibilitychange', back);
    return () => {
      wanted = false;
      if (web) document.removeEventListener('visibilitychange', back);
      ask(false);
    };
  }, [on]);
}
