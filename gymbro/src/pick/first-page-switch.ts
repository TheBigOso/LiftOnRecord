/**
 * The one switch for the first page of Pick exercises: search, Start workout, Give me a workout, Saved workouts,
 * Workout ideas and the muscle groups, all on one page (GYM-362).
 *
 * FLAGGED FOR REMOVAL. Ryan, 2026-12-23, after tapping a saved workout: "When you click on saved workouts right now,
 * it just says pick exercises. That whole page needs to be removed from the app." And then: "maybe just archived,
 * right? We don't want to remove anything yet." So it is hidden and NOTHING IS DELETED, the way Your workout is
 * (GYM-327, ./your-workout/page-switch.ts). The exercise list, also called Pick exercises, is a different step and stays.
 *
 * While it is hidden: whatever opened it opens the Muscle group page (src/shell/navigate.ts), saved workouts are
 * opened, edited, shared and removed on Home, and Give me a workout and Workout ideas have no way in.
 * Turning PICK_FIRST_PAGE to true brings the page back on every way in.
 *
 * This file keeps no imports, so the unit test runners can load it with routes.ts and back-trail.ts.
 */
export const PICK_FIRST_PAGE = false;

const testBuild = (typeof __DEV__ !== 'undefined' && __DEV__) || process.env.EXPO_PUBLIC_TEST_BUILD === '1';

/** Test and development builds only: `?pickFirst=on` shows the page, so its own check scripts still check it. */
const onInTest: boolean =
  testBuild &&
  typeof window !== 'undefined' &&
  typeof window.location !== 'undefined' &&
  new URLSearchParams(window.location.search).get('pickFirst') === 'on';

/** True while the first page of Pick exercises is part of the app. */
export function pickFirstPage(): boolean {
  return PICK_FIRST_PAGE || onInTest;
}
