/**
 * The slim app: only the core loop is on (Ryan, 2026-12-19, GYM-314, issue 1035).
 *
 * Ryan: "no ads no leaderboard nothing extra. I want to hold onto all that info and ideas and tickets but I want
 * to streamline and slim down this app so it's not taking all my tokens and I have something I can use today."
 *
 * NOTHING IS DELETED. Every screen, button, card and check of the hidden areas stays in the code, exactly the way
 * the paid screens stay in the code behind PRO_FOR_EVERYONE (GYM-289, src/plan/everyone-pro.ts). This file is the
 * one switch. Turning an area back on is one line in `hiddenAreas` below, and nothing else changes.
 *
 * What is on: Sign in, Home (the week calendar and tapping a day for history), the Muscle group page, Pick
 * exercises, the Exercise page with its reps and weights, Finish and the summary, Recent workouts, Saved
 * workouts, Stats, Profile and Workout settings.
 *
 * Build-time guard: a test or development build can look at a hidden area with `?slim=off` in the address, the
 * same escape hatch `?plan=free` gives the hidden Free plan (GYM-289). A release build has no such address: the
 * switch below is the only thing that decides, so nothing hidden can be reached in the app Ryan ships.
 */

/** The whole slim switch. Off brings every area back at once, with no other change. */
export const SLIM_LOOP = true;

/** The areas GYM-314 can hide. Each one is a separate line below, so each can come back on its own. */
export type SlimArea =
  | 'ads'
  | 'pro'
  | 'leaderboard'
  | 'social'
  | 'coach'
  | 'weightClass'
  | 'progressPhotos'
  | 'joining'
  | 'developer'
  | 'exerciseJumps'
  | 'exerciseRelated'
  | 'exerciseVideos'
  | 'exerciseSuggestions'
  | 'exerciseComments'
  | 'exercisePicked'
  | 'exerciseLogBar'
  | 'exerciseCloseSet'
  | 'finishRecords'
  | 'finishNote'
  | 'finishShare'
  | 'finishLeftOff'
  | 'finishNotTrained'
  | 'finishCloseEmpty'
  | 'homeSearch'
  | 'statsMovedBars';

/**
 * One line per area: true hides it, false brings it back on its own (Ryan, 2026-12-19, GYM-314).
 * These are the areas Ryan named, on 2026-12-19, 2026-12-21 and 2026-12-23. Everything not listed here is part of the core loop and is never hidden.
 */
const hiddenAreas: Record<SlimArea, boolean> = {
  /** The banner ad on Home and the Free plan ad screen (screen 2). */
  ads: true,
  /** The Pro card on Home (Pro ends), the Go Pro screen (2a) and the Menu's plan line. */
  pro: true,
  /** The Leaderboard button, the Leaderboard screen (7) and the small Leaderboards block on Home. */
  leaderboard: true,
  /** Social (8), its Coaches card, the Friends and Social menu lines and Profile's sharing cards. */
  social: true,
  /** The AI coach button, the AI coach screen (10), its sheet on the Exercise page and its saved workout row. */
  coach: true,
  /** The Weight class sheet (7a). */
  weightClass: true,
  /** Progress photos (9a) and its card in Profile. */
  progressPhotos: true,
  /** Joining: the Consent screens (8a) a person goes through to join friends and sharing. */
  joining: true,
  /** The Developer panel (12) and its Menu line. */
  developer: true,
  // Five parts of the Exercise page (Ryan, 2026-12-21: "ok remove these items for now"). Each has its own backlog ticket.
  /** The row of jump buttons, Log sets to Comments (GYM-330). */
  exerciseJumps: true,
  /** "Easier, harder, similar", with Swap it in and Add it to today's workout (GYM-331). */
  exerciseRelated: true,
  /** "Watch it done": the YouTube videos and the box to add a link (GYM-332). */
  exerciseVideos: true,
  /** "Something wrong with this exercise?", the suggestion box (GYM-333). */
  exerciseSuggestions: true,
  /** Comments (GYM-334). */
  exerciseComments: true,
  // Two more parts of the Exercise page (Ryan, 2026-12-23).
  /** "Picked for today": the tiles of today's exercises, Edit and Add more exercises (GYM-357). */
  exercisePicked: true,
  /** The phone's bar that came up while scrolling: Log set, "All 4 sets done" and Next (GYM-355). */
  exerciseLogBar: true,
  /** "Close set 5" on an open set: tapping away closes it (Ryan, 2026-12-26, GYM-382). */
  exerciseCloseSet: true,
  // Five parts of the page after Finish (Ryan, 2026-12-21: "ok remove these items for now"). Each has its own backlog
  // ticket. Stats opened any other way keeps Where you left off and Not trained lately.
  /** Records: the new bests this workout set (GYM-335). */
  finishRecords: true,
  /** "Note about this workout" (GYM-336). */
  finishNote: true,
  /** "Share this workout" (GYM-337). */
  finishShare: true,
  /** "Where you left off" (GYM-338). Reopen workout, beside Done, opens the same exercise. */
  finishLeftOff: true,
  /** "Not trained lately" (GYM-339). */
  finishNotTrained: true,
  /** "Close without saving" on Nothing logged yet: Done under the card does the same (2026-12-21). */
  finishCloseEmpty: true,
  /** The search box on Home, in the page on a phone and in the top bar on tablet and computer (GYM-346, Ryan, 2026-12-23). */
  homeSearch: true,
  /** Stats, Total workout: the "Weight moved, by exercise" bars. The progress lines took their place (GYM-359). */
  statsMovedBars: true,
};

/**
 * Test and development builds only: `?slim=off` never reaches a release build.
 * This file keeps no imports on purpose (everyone-pro.ts has none either), so the unit test runners that compile
 * routes.ts on its own can load it without React Native.
 */
const testBuild = (typeof __DEV__ !== 'undefined' && __DEV__) || process.env.EXPO_PUBLIC_TEST_BUILD === '1';

/**
 * True when this run was told to put the slim switch aside, so the hidden areas can still be checked
 * (`?slim=off`). Read once at start, the way the session reads its own address switches. Web only: there is no
 * address to read on a phone, so a phone build is always slim.
 */
const slimOffInTest: boolean = (() => {
  if (!testBuild) return false;
  if (typeof window === 'undefined' || typeof window.location === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('slim') === 'off';
})();

/** True while this area is hidden. One line in `hiddenAreas` above turns it back on. */
export function areaHidden(area: SlimArea): boolean {
  if (slimOffInTest) return false;
  return SLIM_LOOP && hiddenAreas[area];
}

/** Which area each hidden screen belongs to, by its address. Used by the frame's one address guard and by checks. */
export const hiddenScreenAreas: Record<string, SlimArea> = {
  '/ad': 'ads',
  '/go-pro': 'pro',
  '/leaderboard': 'leaderboard',
  '/weight-class': 'weightClass',
  '/social': 'social',
  '/consent': 'joining',
  '/ai-coach': 'coach',
  '/progress-photos': 'progressPhotos',
  '/developer': 'developer',
};

/** The area a screen belongs to while it is hidden, else undefined. An address for it must open Home. */
export function hiddenAreaForPath(path: string): SlimArea | undefined {
  const bare = path.split('?')[0] || '/';
  const clean = bare.length > 1 ? bare.replace(/\/+$/, '') : bare;
  const area = hiddenScreenAreas[clean];
  return area && areaHidden(area) ? area : undefined;
}

/** Which of the five main buttons GYM-307 decided are hidden, by their place. */
const areaForMainPlace: Record<string, SlimArea> = {
  leaderboard: 'leaderboard',
  coach: 'coach',
  social: 'social',
};

/** True while this main button is off the bar, the rail and the side menu. */
export function mainPlaceHidden(place: string): boolean {
  const area = areaForMainPlace[place];
  return area !== undefined && areaHidden(area);
}

/** Which Menu lines are hidden, by their key. */
const areaForMenuLine: Record<string, SlimArea> = {
  plan: 'pro',
  coach: 'coach',
  social: 'social',
  friends: 'social',
  // Privacy opens Profile's sharing part, and all three sharing cards are about friends, the world ranking and
  // contacts, which go with Social. With nothing shared there is nothing on that part to choose, so the line
  // would open an empty place. It comes back with Social.
  privacy: 'social',
  developer: 'developer',
};

/** True while this Menu line is off every menu. */
export function menuLineHidden(key: string): boolean {
  const area = areaForMenuLine[key];
  return area !== undefined && areaHidden(area);
}
