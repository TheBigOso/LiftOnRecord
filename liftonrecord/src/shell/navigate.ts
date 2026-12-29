import { router, usePathname } from 'expo-router';
import { useCallback } from 'react';

import { pickFirstPage } from '@/pick/first-page-switch';
import { exerciseById } from '@/pick/library';
import { signOut } from '@/server/auth';
import { getSession, setSession } from '@/state/session';

import { goProPath, href, screenForPath, screens, type MenuLine } from './routes';
import { useSheetLeave } from './sheet-leave';
import { markMove } from './trail';

/** Opens a screen on top of the one showing, for example a sheet or the Menu. */
export function open(path: string) {
  markMove('forward');
  router.navigate(href(path));
}

/**
 * Opens the summary after Finish (GYM-253). The finished workout is done, so it must not be the screen behind the
 * summary: Home is opened first and the summary goes on top of it. Back from the summary then goes Home every way
 * it can be asked for (the top bar's back button, the browser's back, the phone's back), and never reopens the
 * workout that was just finished. "Back to the workout" and Undo still reopen it on purpose.
 * The summary also cuts the trail back to Home itself (src/stats/stats-screen.tsx), so the back button names Home
 * even if the trail keeper has not seen Home go by yet.
 */
export function openAfterFinish(path: string) {
  // Home is opened first, so it is the screen under the summary and the Workout screen is left behind.
  markMove('forward');
  move(screens.home.path, screens.workout.path);
  // Then the summary, on the next tick so the router and the back trail have taken Home in first.
  setTimeout(() => {
    markMove('forward');
    router.navigate(href(path));
  }, 0);
}

/**
 * Goes to a screen from anywhere: a main button, a menu line or a back button.
 * Each of the five main places keeps its own history, so moving between two of them
 * switches place, and anything else closes what is on top until the screen is reached.
 */
export function goTo(path: string, fromPath: string) {
  markMove('forward');
  // Pick exercises opened on its Muscle groups step: Back on its exercise step returns to that step, not to the
  // Muscle group page (GYM-308). The page's own Next sets the exercise step before it comes here.
  if (screenForPath(path)?.path === screens.pickExercises.path) {
    const session = getSession();
    // Its first page is hidden (GYM-362), so whatever opens that page opens the Muscle group page.
    if (session.pickStep === 'groups' && !pickFirstPage()) {
      move(screens.muscleGroup.path, fromPath);
      return;
    }
    if (session.pickStep === 'groups' && session.exercisesFrom !== 'groups') setSession({ exercisesFrom: 'groups' });
  }
  move(path, fromPath);
}

function move(path: string, fromPath: string) {
  const from = screenForPath(fromPath)?.place;
  const to = screenForPath(path)?.place;
  if (from && to && from !== to) {
    router.navigate(href(path));
    return;
  }
  router.dismissTo(href(path));
}

/**
 * Goes back to `path`, the screen the person came from (a back button, a sheet's Close, an in-screen Back), GYM-248.
 * The trail is cut back to it, and Pick exercises opens on the step it was left on.
 */
export function goBack(path: string, fromPath: string) {
  markMove('back');
  if (screenForPath(fromPath)?.path === screens.muscleGroup.path && screenForPath(path)?.path === screens.pickExercises.path) {
    // Back from the Muscle group page in the Start workout flow (GYM-309) lands on the Workout screen itself, the
    // step the Start workout button is on, and the flow is over.
    setSession({ startWorkoutFlow: false, pickStep: 'groups', pickStepLeft: 'groups' });
  }
  const session = getSession();
  if (screenForPath(path)?.path === screens.pickExercises.path && session.pickStep !== session.pickStepLeft) {
    setSession({ pickStep: session.pickStepLeft });
  }
  move(path, fromPath);
}

/**
 * Goes back to the exercise step of Pick exercises, whichever step it was left on (Add more exercises, GYM-350).
 * The muscle groups are not kept when the app closes, and with none the list is empty. Then it opens on the groups of
 * the exercises already picked.
 */
export function backToExerciseList(fromPath: string) {
  const { selectedGroups, pickedExercises } = getSession();
  const pickedGroups = new Set(pickedExercises.flatMap((id) => exerciseById(id)?.group ?? []));
  setSession({ pickStepLeft: 'exercises', selectedGroups: selectedGroups.length > 0 ? selectedGroups : [...pickedGroups] });
  goBack(screens.pickExercises.path, fromPath);
}

export function openMenuLine(line: MenuLine, fromPath: string) {
  if (line.signsOut) {
    // Sign out asks nothing and loses nothing (GYM-95): a workout in progress is kept.
    // Server build: signs out of Supabase and clears this person's rows on the device; it marks the session signed
    // out at once, so the setSession below then has nothing more to do. With the switch off signOut() does nothing.
    void signOut();
    setSession({ signedIn: false });
    router.replace(href(line.path));
    return;
  }
  goTo(line.path, fromPath);
}

/** goTo for components: it reads the screen showing now by itself. */
export function useGoTo() {
  const pathname = usePathname();
  // Inside a sheet over a workout, the sheet closes first (GYM-251).
  const leaveSheet = useSheetLeave();
  return useCallback(
    (path: string) => {
      leaveSheet?.();
      goTo(path, pathname);
    },
    [pathname, leaveSheet],
  );
}

/** goBack for components: it reads the screen showing now by itself. */
export function useGoBack() {
  const pathname = usePathname();
  return useCallback((path: string) => goBack(path, pathname), [pathname]);
}

export function useOpenMenuLine() {
  const pathname = usePathname();
  return useCallback((line: MenuLine) => openMenuLine(line, pathname), [pathname]);
}

/** For locked cards: opens Go Pro with ?from= the screen showing, so a buyer lands back on it (GYM-75). */
export function useOpenGoPro() {
  const pathname = usePathname();
  const leaveSheet = useSheetLeave();
  return useCallback(() => {
    leaveSheet?.();
    goTo(goProPath(pathname), pathname);
  }, [pathname, leaveSheet]);
}
