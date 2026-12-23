/**
 * The one switch for the Your workout page, step 3 of Pick exercises (GYM-327).
 *
 * Ryan, 2026-12-21: "I want that removed." and "Save it for another time if we want it." The Workout page has the
 * same set, reps and weight controls, so Your workout was an extra stop. NOTHING IS DELETED: the page, its bar and
 * its check script stay in the code, the way the slim switch keeps its areas (GYM-314, src/slim/slim-loop.ts).
 * Turning YOUR_WORKOUT_PAGE to true brings the page back on every way in (backlog ticket GYM-326).
 *
 * This file keeps no imports, so src/state/session.ts can read it.
 */
export const YOUR_WORKOUT_PAGE = false;

const testBuild = (typeof __DEV__ !== 'undefined' && __DEV__) || process.env.EXPO_PUBLIC_TEST_BUILD === '1';

/** Test and development builds only: `?yourWorkout=on` shows the page, so scripts/check-your-workout.py still checks it. */
const onInTest: boolean =
  testBuild &&
  typeof window !== 'undefined' &&
  typeof window.location !== 'undefined' &&
  new URLSearchParams(window.location.search).get('yourWorkout') === 'on';

/** True while Your workout is part of the way to the Workout page. */
export function yourWorkoutPage(): boolean {
  return YOUR_WORKOUT_PAGE || onInTest;
}
