/**
 * The screens of the app (the 18 of the wire diagram, plus 4b and 4c from GYM-249), written once.
 * The frame, the Menu and the placeholders all read from this list, so they cannot drift apart.
 */

import type { Href } from 'expo-router';

import type { IconName } from '@/components/icon';
import { PRO_FREE_FOR_NOW } from '@/plan/everyone-pro';
import { pickFirstPage } from '@/pick/first-page-switch';
import { mainPlaceHidden, menuLineHidden } from '@/slim/slim-loop';

/**
 * The places that keep their own history. Five of them have a main button (see mainButtons). Social kept its place
 * when it left the bar for the Menu (GYM-307), so it still opens where the person left it.
 */
export type MainPlace = 'home' | 'muscle' | 'social' | 'workout' | 'leaderboard' | 'coach';

/**
 * How the frame shows around a screen (GYM-02):
 * - 'full': bottom bar, rail or side menu as usual.
 * - 'none': no bar, rail, side menu or Menu (Sign in, Free plan ad).
 * - 'sheet': a sheet. On a phone it fills the screen with no bar. On tablet and computer
 *   the frame stays in view but is covered and cannot be used (GYM-130, GYM-163).
 */
export type FrameMode = 'full' | 'none' | 'sheet';

export type ScreenInfo = {
  /** The number on the wire diagram and the mockup. */
  number: string;
  name: string;
  path: string;
  frame: FrameMode;
  /** Which of the five main buttons is highlighted on this screen, if any. */
  place?: MainPlace;
  /**
   * The back button's fixed place: where it goes, and what it says, when the person did not come from another screen
   * (a fresh load or a link). Otherwise the back button goes to the screen they came from (src/shell/trail.ts, GYM-248).
   */
  back?: { label: string; path: string };
  /** The back button always goes to `back`, wherever the person came from (a ticket fixes it, such as GYM-113 for Go Pro). */
  fixedBack?: boolean;
};

export const screens = {
  signIn: { number: '1', name: 'Sign in', path: '/sign-in', frame: 'none' },
  ad: { number: '2', name: 'Free plan ad', path: '/ad', frame: 'none' },
  goPro: {
    number: '2a',
    name: 'Go Pro',
    path: '/go-pro',
    frame: 'full',
    back: { label: 'Home', path: '/' },
    // Stay on Free and Back open Home whichever way the person came in (GYM-113).
    fixedBack: true,
  },
  home: { number: '3', name: 'Home', path: '/', frame: 'full', place: 'home' },
  history: {
    number: '3a',
    name: 'Workout history',
    path: '/history',
    frame: 'full',
    place: 'home',
    back: { label: 'Home', path: '/' },
  },
  pickExercises: {
    number: '4',
    name: 'Pick exercises',
    path: '/pick-exercises',
    frame: 'full',
    place: 'workout',
  },
  searchExercises: {
    number: '4a',
    name: 'Search all exercises',
    path: '/search-exercises',
    frame: 'sheet',
    place: 'workout',
    back: { label: 'Pick exercises', path: '/pick-exercises' },
  },
  // Saved workout detail and its Edit page (GYM-249). Not on the wire diagram yet: 4b and 4c are new numbers.
  // The workout shown is the one last opened (setViewing in src/pick/saved/saved-store.ts), so a back button that
  // drops the ?id= still lands on it.
  savedWorkout: {
    number: '4b',
    name: 'Saved workout',
    path: '/saved-workout',
    frame: 'full',
    place: 'workout',
    back: { label: 'Pick exercises', path: '/pick-exercises' },
  },
  savedWorkoutEdit: {
    number: '4c',
    name: 'Edit workout',
    path: '/saved-workout-edit',
    frame: 'full',
    place: 'workout',
    back: { label: 'Saved workout', path: '/saved-workout' },
  },
  workout: {
    number: '5',
    name: 'Workout',
    path: '/workout',
    frame: 'full',
    place: 'workout',
    back: { label: 'Exercises', path: '/pick-exercises' },
  },
  stats: {
    number: '6',
    name: 'Stats',
    path: '/stats',
    frame: 'full',
    back: { label: 'Home', path: '/' },
  },
  leaderboard: {
    number: '7',
    name: 'Leaderboard',
    path: '/leaderboard',
    frame: 'full',
    place: 'leaderboard',
  },
  weightClass: {
    number: '7a',
    name: 'Weight class',
    path: '/weight-class',
    frame: 'sheet',
    place: 'leaderboard',
    back: { label: 'Leaderboard', path: '/leaderboard' },
  },
  social: { number: '8', name: 'Social', path: '/social', frame: 'full', place: 'social' },
  consent: {
    number: '8a',
    name: 'Consent',
    path: '/consent',
    frame: 'sheet',
    place: 'social',
    back: { label: 'Social', path: '/social' },
  },
  profile: {
    number: '9',
    name: 'Profile',
    path: '/profile',
    frame: 'full',
    back: { label: 'Home', path: '/' },
  },
  progressPhotos: {
    number: '9a',
    name: 'Progress photos',
    path: '/progress-photos',
    frame: 'full',
    back: { label: 'Profile', path: '/profile' },
  },
  coach: { number: '10', name: 'AI coach', path: '/ai-coach', frame: 'full', place: 'coach' },
  // The Muscle group page (GYM-308). Not on the wire diagram yet: 14 is a new number. Its back button shows only
  // in the Start workout flow (GYM-309, muscleGroupBack in back-trail.ts), so it has no fixed back place here.
  muscleGroup: { number: '14', name: 'Muscle group', path: '/muscle-group', frame: 'full', place: 'muscle' },
  workoutSettings: {
    number: '11',
    name: 'Workout settings',
    path: '/workout-settings',
    frame: 'full',
    back: { label: 'Profile', path: '/profile' },
  },
  developer: {
    number: '12',
    name: 'Developer panel',
    path: '/developer',
    frame: 'full',
    back: { label: 'Home', path: '/' },
  },
  // GYM-466. Not on the wire diagram yet: 15 and 16 are new numbers. Readable signed out too (shell.tsx).
  terms: { number: '15', name: 'Terms of service', path: '/terms', frame: 'full', back: { label: 'Profile', path: '/profile' } },
  privacy: { number: '16', name: 'Privacy policy', path: '/privacy', frame: 'full', back: { label: 'Profile', path: '/profile' } },
  menu: { number: '13', name: 'Menu', path: '/menu', frame: 'full' },
} as const satisfies Record<string, ScreenInfo>;

export type ScreenKey = keyof typeof screens;

export const screenList: ScreenInfo[] = Object.values(screens);

export function screenForPath(pathname: string): ScreenInfo | undefined {
  const bare = pathname.split('?')[0] || '/';
  const clean = bare.length > 1 ? bare.replace(/\/+$/, '') : bare;
  return screenList.find((screen) => screen.path === clean);
}

/**
 * Go Pro opened from a locked card: `from` is the screen to land back on after buying (GYM-75).
 * Only a known screen is used, so an address cannot send the person somewhere odd.
 */
export function goProPath(from: string): string {
  return `${screens.goPro.path}?from=${encodeURIComponent(from)}`;
}

/** Where Go Pro sends a buyer: the `from` screen when it is a known screen other than Go Pro, else Home. */
export function landingAfterBuying(from: string | undefined): string {
  const screen = from ? screenForPath(from) : undefined;
  if (!screen || screen.path === screens.goPro.path || screen.frame === 'none' || screen.path === screens.menu.path) return screens.home.path;
  return screen.path;
}

/** Typed routes are generated by Expo; this keeps the one cast in one place. */
export function href(path: string): Href {
  return path as Href;
}

export type MainButton = { place: MainPlace; label: string; icon: IconName; path: string };

/**
 * Every main button Ryan decided on 2026-12-14 (GYM-307): Home, Muscle group, Workout, Leaderboard, AI coach.
 * Social left the bar and is a Menu line. This list is kept whole and is not deleted: GYM-314 switches the
 * Leaderboard and AI coach buttons off, and one line in src/slim/slim-loop.ts brings either of them back.
 */
export const allMainButtons: MainButton[] = [
  { place: 'home', label: 'Home', icon: 'home', path: screens.home.path },
  { place: 'muscle', label: 'Muscle group', icon: 'list', path: screens.muscleGroup.path },
  { place: 'workout', label: 'Workout', icon: 'workout', path: screens.pickExercises.path },
  { place: 'leaderboard', label: 'Leaderboard', icon: 'trophy', path: screens.leaderboard.path },
  { place: 'coach', label: 'AI coach', icon: 'coach', path: screens.coach.path },
];

/**
 * The main buttons in the bar today. While the slim switch is on (GYM-314) that is three: Home, Muscle group,
 * Workout. The bar, the rail and the side menu all draw this one list.
 */
export const mainButtons: MainButton[] = allMainButtons.filter((button) => !mainPlaceHidden(button.place));

/** Where the Workout button goes: Pick exercises, or the workout in progress (GYM-81). */
export function pathForMainButton(button: MainButton, workoutInProgress: boolean): string {
  if (button.place === 'workout' && workoutInProgress) return screens.workout.path;
  return button.path;
}

/** Where Saved workouts is: Home, scrolled to them, or the first page of Pick exercises when that is on (GYM-362). */
export const savedWorkoutsPath = pickFirstPage() ? screens.pickExercises.path : `${screens.home.path}?part=saved`;

export type MenuLine = {
  key: string;
  label: string;
  icon: IconName;
  path: string;
  /** Shown only to developer accounts (GYM-43, GYM-77). */
  developerOnly?: boolean;
  /** Signs the person out before going to its place. */
  signsOut?: boolean;
  /** The Go Pro line for Free, or the plan line for Pro (GYM-187, GYM-188). */
  planLine?: boolean;
};

/**
 * Every Menu line, in the decided order (GYM-95, GYM-188, GYM-190). The phone Menu, the tablet Menu and the
 * computer side menu all draw one list, every line, in this order (GYM-02, GYM-252). This list is kept whole
 * and is not deleted; what is shown today is `menuLines` below.
 */
export const allMenuLines: MenuLine[] = [
  { key: 'plan', label: 'Go Pro', icon: 'star', path: screens.goPro.path, planLine: true },
  { key: 'exercises', label: 'Exercises', icon: 'list', path: screens.pickExercises.path },
  { key: 'profile', label: 'Profile', icon: 'user', path: screens.profile.path },
  {
    key: 'workout-settings',
    label: 'Workout settings',
    icon: 'gear',
    path: screens.workoutSettings.path,
  },
  { key: 'saved-workouts', label: 'Saved workouts', icon: 'save', path: savedWorkoutsPath },
  { key: 'coach', label: 'AI coach', icon: 'coach', path: screens.coach.path },
  // Social left the bottom bar for the Menu (Ryan, 2026-12-14, GYM-307). It sits before Friends, so it is the line lit on Social.
  { key: 'social', label: 'Social', icon: 'social', path: screens.social.path },
  { key: 'friends', label: 'Friends', icon: 'social', path: screens.social.path },
  { key: 'stats', label: 'Stats', icon: 'chart', path: screens.stats.path },
  // Settings and Privacy live in Profile (GYM-95): each opens at its own part, not the top of Profile (GYM-252).
  { key: 'settings', label: 'Settings', icon: 'sliders', path: `${screens.profile.path}?part=settings` },
  { key: 'privacy', label: 'Privacy', icon: 'shield', path: `${screens.profile.path}?part=privacy` },
  {
    key: 'developer',
    label: 'Developer panel',
    icon: 'lock',
    path: screens.developer.path,
    developerOnly: true,
  },
  { key: 'sign-out', label: 'Sign out', icon: 'out', path: screens.signIn.path, signsOut: true },
];

/**
 * The Menu lines shown today. While the slim switch is on (GYM-314) the plan line, AI coach, Social, Friends and
 * the Developer panel are off. Nothing is deleted: `allMenuLines` above keeps every line, and one line in
 * src/slim/slim-loop.ts brings an area's line back.
 */
export const menuLines: MenuLine[] = allMenuLines.filter((line) => !menuLineHidden(line.key));

/** What the plan line reads. The Pro wording is not decided (GYM-187); "Pro" is a stand-in. */
/**
 * Free sees Go Pro; a Pro that was bought sees its plan, "Pro, monthly" or "Pro, yearly" (Ryan, 2026-12-07).
 * While everyone gets Pro for now, an account that did not buy it reads "Pro, free for now" (Ryan, 2026-12-12, GYM-278.3).
 */
export function planLineLabel(plan: 'free' | 'pro', period: 'monthly' | 'yearly' = 'monthly', freeForNow = false): string {
  if (plan !== 'pro') return 'Go Pro';
  return freeForNow ? PRO_FREE_FOR_NOW : `Pro, ${period}`;
}

/** The part of a screen a path opens at, such as "privacy" in /profile?part=privacy. */
export function partOf(path: string): string | undefined {
  const query = path.split('?')[1];
  if (!query) return undefined;
  return new URLSearchParams(query).get('part') ?? undefined;
}

/** A menu line is for the screen showing when its screen and its part are both the same. */
function lineIsFor(line: MenuLine, screenPath: string, part: string | undefined): boolean {
  return line.path.split('?')[0] === screenPath && partOf(line.path) === part;
}

/**
 * The one control lit for the screen showing (GYM-252), so two never light up together.
 * With the main buttons in view (the computer side menu), a screen in one of the five main places lights
 * its main button and no menu line (Social has no main button since GYM-307, so its line is lit). Otherwise the first menu line for that screen and part is lit.
 * Phone and tablet Menu: the main buttons are in the bar or the rail, so the Menu lights its own line.
 */
export function activeNavKey(
  screen: ScreenInfo | undefined,
  part: string | undefined,
  lines: MenuLine[],
  withMainButtons: boolean
): { main?: MainPlace; line?: string } {
  if (!screen) return {};
  // Only a place with a main button lights one: Social has a place but no button (GYM-307), so its menu line is lit.
  const place = screen.place;
  if (withMainButtons && place && mainButtons.some((button) => button.place === place)) return { main: place };
  const line = lines.find((candidate) => !candidate.signsOut && lineIsFor(candidate, screen.path, part));
  return line ? { line: line.key } : {};
}
