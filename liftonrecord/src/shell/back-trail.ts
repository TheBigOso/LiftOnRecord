/**
 * The rules of the back trail (GYM-248), kept free of React and the router so the unit test (back-trail.test.ts) and
 * the shell (trail.ts) use the very same rules.
 * - `trail`: the screens on the way to the one showing, oldest first, each once. Going forward to a screen moves it to
 *   the end, so the back button always names the screen the person was really on just before. Going back (the back
 *   button, a sheet's Close, an in-screen Back, the browser or phone back) cuts the trail back to the screen landed on,
 *   so going back never loops between two screens.
 * - Pick exercises has three steps on one screen. It goes back to its first step when it is left (pick-screen.tsx) and
 *   remembers in `pickStepLeft` the step it was left on, so Back returns to that step and names it.
 */

import { pickFirstPage } from '@/pick/first-page-switch';
import type { Session } from '@/state/session';

import { screenForPath, screens, type ScreenInfo } from './routes';

/** The trail keeps at most this many screens. */
export const longest = 20;

export type Move = 'forward' | 'back';

/** `action`: the button says what the person does there instead of the screen's name, and is orange (GYM-350). */
export type BackTarget = { label: string; path: string; action?: boolean };

/** Sheets, the Menu, Sign in and the ad are never back places. */
export function isBackPlace(screen: ScreenInfo): boolean {
  return screen.frame === 'full' && screen.path !== screens.menu.path;
}

/** What each step of Pick exercises is called on a back button (the names on its step switch; GYM-83 keeps "Exercises"). */
export const pickStepNames: Record<Session['pickStep'], string> = {
  groups: 'Muscle groups',
  exercises: 'Exercises',
  workout: 'Your workout',
};

/**
 * The new trail after `path` is shown.
 * Forward: `path` moves to the end. Back: the trail is cut back to `path`.
 * Not told (the browser or phone back, or an address): a screen already on the trail is a step back, a new one is forward.
 */
export function nextTrail(trail: string[], path: string, move?: Move): string[] {
  const at = trail.indexOf(path);
  if (at === trail.length - 1 && at !== -1) return trail;
  if (at !== -1 && move !== 'forward') return trail.slice(0, at + 1);
  return [...trail.filter((entry) => entry !== path), path].slice(-longest);
}

type TrailState = Pick<Session, 'trail' | 'pickStep' | 'pickStepLeft' | 'lastScreen'>;

/**
 * What changes in the session when `screen` is shown. `before` is the screen shown just before it, `move` how the
 * change was asked for (undefined when the app did not ask: the browser or phone back, or an address).
 */
export function trailChange(state: TrailState, screen: ScreenInfo | undefined, before: ScreenInfo | undefined, move?: Move): Partial<Session> {
  const change: Partial<Session> = {};
  if (!screen) return change;
  if (isBackPlace(screen)) {
    const last = state.trail[state.trail.length - 1];
    const onTrail = state.trail.includes(screen.path);
    // Closing the Menu or a sheet back onto the screen under it is a step back too.
    const closedOver = before !== undefined && !isBackPlace(before) && last === screen.path;
    const wentBack = move === 'back' || (move === undefined && onTrail && (closedOver || last !== screen.path));
    const trail = nextTrail(state.trail, screen.path, move);
    if (trail !== state.trail) change.trail = trail;
    // Going back into Pick exercises (any way) lands on the step it was left on.
    if (wentBack && screen.path === screens.pickExercises.path && state.pickStep !== state.pickStepLeft) {
      change.pickStep = state.pickStepLeft;
    }
  } else if (screen.frame === 'none') {
    // Sign in and the ad start a new way through the app.
    if (state.trail.length > 0) change.trail = [];
  }
  if (screen.path !== screens.menu.path && screen.path !== screens.developer.path && screen.frame !== 'none' && state.lastScreen !== screen.path) {
    change.lastScreen = screen.path;
  }
  return change;
}

/**
 * The Muscle group page (GYM-308) is a main place, so it has no back button of its own. In the Start workout flow
 * (GYM-309: Workout screen, Muscle group page, Pick exercises, Your workout) it goes back one step, to the Workout
 * screen the Start workout button is on. "Workout" is the name on that screen's main button.
 */
export function muscleGroupBack(startWorkoutFlow: boolean): BackTarget | undefined {
  return startWorkoutFlow ? { label: 'Workout', path: screens.pickExercises.path } : undefined;
}

/**
 * Back on the exercise step of Pick exercises returns to the Muscle group page when the step was opened from it and
 * that page is the screen before Pick exercises on the trail (GYM-308, GYM-309). Otherwise it is the Muscle groups step.
 */
export function exercisesBackToMuscleGroup(exercisesFrom: Session['exercisesFrom'], trail: string[]): boolean {
  // With the first page hidden there is no Muscle groups step to go back to (GYM-362).
  if (!pickFirstPage()) return true;
  if (exercisesFrom !== 'muscle-group') return false;
  const at = trail.lastIndexOf(screens.pickExercises.path);
  return at > 0 && trail[at - 1] === screens.muscleGroup.path;
}

/**
 * Where the back button of `screen` goes, and what it says: the screen the person came from, or the screen's
 * fixed back place when there is none (opened straight from its address, or a screen whose ticket fixes it).
 */
export function backTargetFor(screen: ScreenInfo | undefined, trail: string[], pickStepLeft: Session['pickStep']): BackTarget | undefined {
  const fixed = screen?.back;
  if (!screen || !fixed) return undefined;
  if (screen.fixedBack) return fixed;
  const at = trail.lastIndexOf(screen.path);
  // On the trail: the screen before it. Not on it (a sheet, or before the keeper has run): the last screen shown.
  const before = at > 0 ? trail[at - 1] : at === -1 && trail.length > 0 ? trail[trail.length - 1] : undefined;
  const came = before ? screenForPath(before) : undefined;
  if (!came || came.path === screen.path) return fixed;
  if (came.path === screens.pickExercises.path) return { label: pickStepNames[pickStepLeft], path: came.path };
  return { label: came.name, path: came.path };
}

/**
 * While one of today's exercises shows on the Workout page, its back button is "Add more exercises" (Ryan, 2026-12-23,
 * GYM-350). It always opens the exercise list, also when the workout was opened from Home: with Picked for today gone
 * it is the only way there. An exercise just being looked at keeps the plain back button.
 */
export function workoutBack(
  target: BackTarget | undefined,
  state: Pick<Session, 'pickedExercises' | 'openedExercise'>
): BackTarget | undefined {
  const viewing = state.openedExercise !== '' && !state.pickedExercises.includes(state.openedExercise);
  if (!target || state.pickedExercises.length === 0 || viewing) return target;
  return { label: 'Add more exercises', path: screens.pickExercises.path, action: true };
}

/** What the phone's back button does: opens a screen, or shows an earlier step of Pick exercises. */
export type PhoneBack = { path: string } | { pickStep: Session['pickStep'] };

/**
 * The phone's own back button (GYM-248.3) does what the back button on the screen does. Without this the router
 * decides, and it closes the app: goTo often replaces the screen it leaves (dismissTo), so nothing is left under
 * Stats, Profile or History. A main place has no back button of its own, so it goes Home.
 * Undefined: left to the phone. Home closes the app, the Menu closes, Sign in and the ad do what they did.
 */
export function phoneBack(
  screen: ScreenInfo | undefined,
  state: Pick<Session, 'trail' | 'pickStep' | 'pickStepLeft' | 'exercisesFrom' | 'startWorkoutFlow'>
): PhoneBack | undefined {
  if (screen && (screen.path === screens.home.path || screen.path === screens.menu.path || screen.frame === 'none')) return undefined;
  if (screen?.path === screens.pickExercises.path && state.pickStep !== 'groups') {
    if (state.pickStep === 'workout') return { pickStep: 'exercises' };
    return exercisesBackToMuscleGroup(state.exercisesFrom, state.trail) ? { path: screens.muscleGroup.path } : { pickStep: 'groups' };
  }
  const target =
    screen?.path === screens.muscleGroup.path ? muscleGroupBack(state.startWorkoutFlow) : backTargetFor(screen, state.trail, state.pickStepLeft);
  return { path: target?.path ?? screens.home.path };
}
