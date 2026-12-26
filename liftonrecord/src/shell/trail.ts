/**
 * Where the person came from (joining pass, wave 2; GYM-248). The shell keeps two facts in the session as the screen changes:
 * - `trail`: the screens on the way to the one showing, oldest first, each once. Going forward to a screen moves it to
 *   the end, so the back button always names the screen the person was really on just before. Going back (the back
 *   button, an in-screen Back, the browser or phone back) cuts the trail back to the screen landed on, so going back
 *   never loops between two screens.
 * - `lastScreen`: the last screen that is not the Menu or the Developer panel (the panel's "came from").
 * Sheets, the Menu, Sign in and the ad are never back places.
 *
 * Pick exercises has three steps on one screen. It goes back to its first step when it is left (pick-screen.tsx), and
 * remembers in `pickStepLeft` the step it was left on, so Back returns to that step and names it (GYM-248: Back from
 * "How to do it" used to land on Muscle groups).
 *
 * The rules themselves are in back-trail.ts (no React, unit tested); this file connects them to the router.
 */

import { usePathname } from 'expo-router';
import { useEffect, useRef } from 'react';

import { getSession, setSession, useSession } from '@/state/session';

import { backTargetFor, muscleGroupBack, trailChange, workoutBack, type BackTarget, type Move } from './back-trail';
import { screenForPath, screens, type ScreenInfo } from './routes';

export { backTargetFor, nextTrail, pickStepNames, type BackTarget, type Move } from './back-trail';

/** How the next screen change was asked for. Set just before navigating; read once by the trail keeper. */
let pending: { move: Move; at: number } | null = null;

/** Called by the app's own navigation (navigate.ts) just before it changes the screen. */
export function markMove(move: Move) {
  pending = { move, at: Date.now() };
}

function takeMove(): Move | undefined {
  const move = pending && Date.now() - pending.at < 3000 ? pending.move : undefined;
  pending = null;
  return move;
}

/** Keeps `trail` and `lastScreen` in step with the screen showing. Used once, by the shell. */
export function useTrailKeeper() {
  const pathname = usePathname();
  // The screen shown before this one: closing the Menu or a sheet back onto Pick exercises is a step back too.
  const previous = useRef<ScreenInfo | undefined>(undefined);
  useEffect(() => {
    const move = takeMove();
    const screen = screenForPath(pathname);
    const before = previous.current;
    previous.current = screen;
    const change = trailChange(getSession(), screen, before, move);
    if (Object.keys(change).length > 0) setSession(change);
  }, [pathname]);
}

/** The back button of `screen`: where it goes and what it says (see backTargetFor in back-trail.ts). */
export function useBackTarget(screen: ScreenInfo | undefined): BackTarget | undefined {
  const { trail, pickStepLeft, startWorkoutFlow, pickedExercises, openedExercise } = useSession();
  // The Muscle group page has a back button only in the Start workout flow (GYM-309).
  if (screen?.path === screens.muscleGroup.path) return muscleGroupBack(startWorkoutFlow);
  const target = backTargetFor(screen, trail, pickStepLeft);
  return screen?.path === screens.workout.path ? workoutBack(target, { pickedExercises, openedExercise }) : target;
}
