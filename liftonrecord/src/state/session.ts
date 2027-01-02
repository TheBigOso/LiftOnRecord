/**
 * The facts the app frame needs (GYM-02): signed in, the plan (GYM-75, GYM-94), developer status (GYM-77), the
 * profile name, no ads today (GYM-111) and a workout in progress (GYM-92).
 *
 * Switch off (the default): all stand-in, as before. On the web, a test build can set the starting values in the
 * address, for example ?plan=pro&developer=0&workout=1&signedOut=1.
 *
 * Switch on (server wave 2, stream s6): signedIn, profileName, plan, proPeriod, proEndsInDays, isDeveloper and
 * noAdsToday come from the server through src/auth/server.ts (profiles, entitlements, account_roles, ad_status),
 * and onAuthStateChange keeps them current. The address overrides are ignored for those facts. isDeveloper is
 * true only after two-factor (aal2), so the Developer panel stays hidden until then. Signing out (here, by
 * setting signedIn false, or through signOut() in @/server/auth) also signs out of Supabase and clears the
 * local sync store.
 */

import { planFor } from '@/plan/everyone-pro';
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

import { standInFavorites, standInHistory, type HistoryEntry, type PastWorkout } from '@/home/history';
import { startGroupsFor, dayAtStart, type StartGroups } from '@/home/start-groups';
import { autoDownloadFor, type AutoDownload } from '@/exercises/auto-rule';
import { listSizeFor, type ListSize } from '@/pick/list-size';
import { yourWorkoutPage } from '@/pick/your-workout/page-switch';

// The flag is read in place in each require condition below, not through serverBuild from @/server/gate: the
// build folds only a literal condition it can see right there, before it collects require() calls, so an imported
// (or even a local) serverBuild would leave the require (and supabase-js) in a switch-off bundle.

export type Session = {
  signedIn: boolean;
  plan: 'free' | 'pro';
  /** True when a test address (?plan=free, ?plan=pro, ?proEnds=) chose the plan, so the Go Pro and ad screens open for that test (GYM-289). */
  planPickedInTest: boolean;
  /** Which Pro plan: the Menu's plan line names it. Go Pro (GYM-75) sets it when buying. A test sets ?proPlan=yearly. */
  proPeriod: 'monthly' | 'yearly';
  /**
   * The account itself bought Pro (its own entitlements row, a stand-in purchase, or ?plan=pro in a test).
   * False while it has Pro only because everyone gets Pro for now: plan labels then read "Pro, free for now" (GYM-278.3).
   */
  paidPro: boolean;
  isDeveloper: boolean;
  workoutInProgress: boolean;
  profileName: string;
  goal: string;
  /** The first day of a new account has no ads at all (GYM-111). */
  noAdsToday: boolean;
  /** Muscle groups ticked on Home today (GYM-86). Kept while the person moves between screens. */
  selectedGroups: string[];
  /** Those of `selectedGroups` that joined because an exercise was picked, not chosen by the person (GYM-348). */
  groupsFromPicks: string[];
  /** Muscle groups starred on Home (GYM-87). Starred groups come first. */
  starredGroups: string[];
  /** The All tile's star (GYM-445): on, All is always the first tile; off, it is the very last. */
  allStarred: boolean;
  /** All was unselected with no muscle group picked (GYM-445). Until the page is opened again; not saved. */
  allOff: boolean;
  /**
   * Stand-in for the exercises picked today (GYM-123): how many are picked in each muscle group.
   * Pick exercises (GYM-06) replaces it. A test can set it in the address, for example ?picked=Chest:2,Back:1.
   */
  pickedToday: Record<string, number>;
  /** The exercises picked today, in the order picked (GYM-44, GYM-83). `pickedToday` is kept in step with it. */
  pickedExercises: string[];
  /** The exercises of the saved workout last loaded, in its order: the exercise list shows them first (GYM-362). */
  loadedExercises: string[];
  /**
   * What was picked before the first change by hand during a workout, so the new picks can be told from the workout's
   * own (GYM-386). Null until then, and again once the Workout page has been open.
   */
  picksBefore: string[] | null;
  /** Home's two questions and its short message live here so a resized window does not lose them. */
  addExercisesAsk: boolean;
  resumeOrStopAsk: boolean;
  todayMessage: string;
  /** What is typed in the Home search box. Shared by the box on a phone and the box in the top bar. */
  searchText: string;
  /** The exercise last opened from a search result. The Workout screen (GYM-123) reads it. */
  openedExercise: string;
  /** Stand-in workout history, most recent first (GYM-86). */
  history: HistoryEntry[];
  /** Whole finished workouts read from the server, newest first (GYM-344). Empty in a build without the server. */
  pastWorkouts: PastWorkout[];
  /** Starred exercises, by id (GYM-14, GYM-87). They show under Favorites on Home. */
  starredExercises: string[];
  /** A workout from an earlier day was left unfinished (GYM-93). A test sets it with ?unfinished=1. */
  unfinishedEarlier: boolean;
  /** Which of the three steps Pick exercises shows (GYM-51): muscle groups, the exercise list, or Your workout. */
  pickStep: 'groups' | 'exercises' | 'workout';
  /** The step Pick exercises was on when it was last left: its back button returns there and names it (GYM-248). */
  pickStepLeft: 'groups' | 'exercises' | 'workout';
  /** Days left of a cancelled Pro, only in its last 14 days (GYM-199). A test sets it with ?proEnds=9. */
  proEndsInDays: number | null;
  /**
   * The last screen shown that is not the Menu or the Developer panel, by path (empty before the first one).
   * The shell keeps it; the Developer panel reads it for "Attach the screen I was on" (GYM-77).
   */
  lastScreen: string;
  /**
   * The screens the person went through to reach the one showing, oldest first, by path (Menu, sheets,
   * Sign in and the ad left out). The shell keeps it; the back button goes to the one before the last,
   * and to the screen's fixed back place only when there is none (a fresh load).
   */
  /** True once the person has opened the AI coach screen; clears the Menu's "New" tag (GYM-186). */
  coachOpened: boolean;
  /** Set by Home's Give me a workout button; Pick exercises makes the workout as it opens, then clears it (GYM-905). */
  giveMeAsk: boolean;
  trail: string[];
  /**
   * The Start workout button on Pick exercises opened the Muscle group page (GYM-309). While it is true that page
   * has a back button to the Workout screen. Opening the page from its own main button clears it.
   */
  startWorkoutFlow: boolean;
  /**
   * Where the exercise step of Pick exercises was opened from (GYM-308, GYM-309): its own Muscle groups step, or the
   * Muscle group page. Its Back button goes back there.
   */
  exercisesFrom: 'groups' | 'muscle-group';
  /** Workout settings: show Push, Pull, Legs tags on workouts (GYM-933). Off by default; kept on sign out. */
  showPplTags: boolean;
  /** Workout settings: tapping the 3D model plays or pauses it (GYM-379, GYM-380). Kept on the device. */
  tapToPlay: boolean;
  /** Workout settings: how big the exercises on Pick exercises are (GYM-448). Kept on the device; read it with listSizeFor. */
  exerciseListSize: ListSize;
  /** The gear on Pick exercises: the muscle groups picking starts with (GYM-495). Kept on the device; read it with startGroupsFor. */
  startGroups: StartGroups;
  /** Settings on Profile: whether 3D exercises download by themselves (GYM-464). Kept on the device. */
  autoDownload: AutoDownload;
  /** The warning that downloads use data was answered (GYM-465). Kept on the device. */
  dataWarned: boolean;
  /** Muscle groups planned on today or days still to come, by local day ("2026-12-12": ['Legs']) (GYM-280). */
  plannedDays: Record<string, string[]>;
  /** The saved workout planned on today or a day still to come, by local day and saved workout id (GYM-306). */
  plannedSaved: Record<string, string>;
};

/** Test and development builds only: the address switches below and the stand-in developer status never reach a release build. */
const builtForChecks = process.env.EXPO_PUBLIC_TEST_BUILD === '1';
const testBuild = __DEV__ || builtForChecks;

/** The auth adapter in a server or sign-in build, else null (with both switches off it is not in the bundle). */
// Two literals, both read in place (GYM-97): EXPO_PUBLIC_USE_SERVER turns on all sixteen server areas, and
// EXPO_PUBLIC_USE_SERVER_AUTH turns on sign-in alone (src/server/sign-in-switch.ts). With both empty the build
// folds the condition to false and the adapter, supabase-js with it, is not in the bundle.
const live: typeof import('@/auth/server') | null =
  process.env.EXPO_PUBLIC_USE_SERVER === '1' || process.env.EXPO_PUBLIC_USE_SERVER_AUTH === '1'
    ? // eslint-disable-next-line @typescript-eslint/no-require-imports
      require('@/auth/server')
    : null;
/** True when this build talks to the server at run time (switch on, address and key set). */
const fromServer = live !== null && live.serverOn();

/** The server-owned facts while nobody is signed in. */
const SIGNED_OUT_FACTS = {
  signedIn: false,
  plan: 'free',
  proPeriod: 'monthly',
  paidPro: false,
  proEndsInDays: null,
  isDeveloper: false,
  profileName: '',
  noAdsToday: false,
} as const satisfies Partial<Session>;

function startingSession(): Session {
  const session: Session = {
    signedIn: true,
    // Everyone gets Pro for now (GYM-94, GYM-278); the Free plan stays in the code for #936.
    plan: planFor('free'),
    planPickedInTest: false,
    proPeriod: 'monthly',
    paidPro: false,
    // Developer status comes from the server (GYM-77.1). Until then only test builds have it.
    isDeveloper: testBuild,
    workoutInProgress: false,
    profileName: 'TheBigOso#7777',
    goal: 'muscle size',
    noAdsToday: false,
    selectedGroups: [],
    groupsFromPicks: [],
    // Sample stars are for the check scripts only, the same as starredExercises below (GYM-341).
    starredGroups: builtForChecks ? ['Chest', 'Back'] : [],
    allStarred: true,
    allOff: false,
    pickedToday: {},
    pickedExercises: [],
    loadedExercises: [],
    picksBefore: null,
    addExercisesAsk: false,
    resumeOrStopAsk: false,
    todayMessage: '',
    searchText: '',
    openedExercise: '',
    // The sample workouts are for the check scripts only. Anyone using the app starts with none, so the calendar, Stats
    // and last time's weights hold only what the person logged (GYM-474).
    history: builtForChecks ? standInHistory : [],
    pastWorkouts: [],
    // The sample stars are for the check scripts only. Anyone using the app starts with none, so nothing looks chosen
    // before they choose it (GYM-341).
    starredExercises: builtForChecks ? standInFavorites : [],
    unfinishedEarlier: false,
    pickStep: 'groups',
    pickStepLeft: 'groups',
    proEndsInDays: null,
    lastScreen: '',
    coachOpened: false,
    giveMeAsk: false,
    trail: [],
    startWorkoutFlow: false,
    exercisesFrom: 'groups',
    showPplTags: false,
    tapToPlay: true,
    exerciseListSize: 'small',
    startGroups: 'all',
    autoDownload: 'on',
    // The check scripts start as somebody who answered it; ?dataWarning=1 shows it.
    dataWarned: builtForChecks,
    plannedDays: {},
    plannedSaved: {},
  };
  if (fromServer) {
    // Signed out until the stored sign-in has been read (the root layout waits for that before drawing).
    Object.assign(session, SIGNED_OUT_FACTS);
  }
  if (testBuild && Platform.OS === 'web' && typeof window !== 'undefined') {
    const query = new URLSearchParams(window.location.search);
    // With the server on, these facts belong to the server and the address cannot change them.
    if (!fromServer) {
      // ?plan=pro is an account that bought Pro, so the paid screens and wording stay testable (GYM-278.3, GYM-289.1).
      if (query.get('plan') === 'pro') {
        session.plan = 'pro';
        session.planPickedInTest = true;
        session.paidPro = true;
      }
      // Free stays testable while everyone is Pro (#936).
      if (query.get('plan') === 'free') {
        session.plan = 'free';
        session.planPickedInTest = true;
      }
      if (query.get('proPlan') === 'yearly') session.proPeriod = 'yearly';
      if (query.get('developer') === '0') session.isDeveloper = false;
      if (query.get('signedOut') === '1') session.signedIn = false;
      const name = query.get('name');
      if (name) session.profileName = name;
    }
    if (query.get('workout') === '1') session.workoutInProgress = true;
    const picked = query.get('picked');
    if (picked) {
      for (const part of picked.split(',')) {
        const [group, count] = part.split(':');
        if (group && Number(count) > 0) session.pickedToday[group] = Number(count);
      }
    }
    // ?exercises=id,id picks those library exercises for today, in that order (proof pictures, GYM-56).
    const exercises = query.get('exercises');
    if (exercises) session.pickedExercises = exercises.split(',').filter(Boolean);
    // ?opened=id looks at that exercise on the Workout page without picking it (check scripts, GYM-389).
    const opened = query.get('opened');
    if (opened) session.openedExercise = opened;
    if (query.get('history') === '0') {
      session.history = [];
      session.starredExercises = [];
    }
    if (query.get('unfinished') === '1') session.unfinishedEarlier = true;
    // ?ppl=1 turns the Push, Pull, Legs tags on (proof pictures, GYM-933).
    if (query.get('ppl') === '1') session.showPplTags = true;
    // ?listSize=tiles shows the exercise list in that size (check scripts, GYM-448).
    const listSize = query.get('listSize');
    if (listSize) session.exerciseListSize = listSizeFor(listSize);
    // ?downloads=off or wifi sets when 3D exercises download, ?dataWarning=1 is a phone that never saw the warning (GYM-464, GYM-465).
    const downloads = query.get('downloads');
    if (downloads) session.autoDownload = autoDownloadFor(downloads);
    if (query.get('dataWarning') === '1') session.dataWarned = false;
    if (query.get('noAds') === '1' && !fromServer) session.noAdsToday = true;
    // Test builds also take 0, the last day ("Pro ends today").
    const proEndsText = query.get('proEnds');
    const proEnds = Number(proEndsText);
    const lowest = process.env.EXPO_PUBLIC_TEST_BUILD === '1' || __DEV__ ? 0 : 1;
    if (!fromServer && proEndsText !== null && proEndsText !== '' && Number.isInteger(proEnds) && proEnds >= lowest && proEnds <= 14) {
      session.plan = 'pro';
      // Only a Pro that was bought and then cancelled has an end date.
      session.planPickedInTest = true;
      session.paidPro = true;
      session.proEndsInDays = proEnds;
    }
    const step = query.get('step');
    if (step === 'groups' || step === 'exercises' || (step === 'workout' && yourWorkoutPage())) session.pickStep = step;
    // Your workout is off (GYM-327): its address opens the step before it.
    else if (step === 'workout') session.pickStep = 'exercises';
    const selected = query.get('selected');
    if (selected) session.selectedGroups = selected.split(',').filter(Boolean);
    // ?startGroups=none or Chest,Back is what picking starts with (check scripts, GYM-495).
    const startGroups = query.get('startGroups');
    if (startGroups) {
      session.startGroups = startGroupsFor(startGroups === 'none' ? startGroups : startGroups.split(','));
      if (!selected && !session.workoutInProgress && session.pickedExercises.length === 0) Object.assign(session, dayAtStart(session.startGroups));
    }
  }
  return session;
}

let current: Session = startingSession();
const listeners = new Set<() => void>();

function apply(change: Partial<Session>) {
  current = { ...current, ...change };
  listeners.forEach((listener) => listener());
}

export function setSession(change: Partial<Session>) {
  if (fromServer && live && change.signedIn === false && current.signedIn) {
    // Sign out from the Menu (GYM-95): also sign out of the server and clear this person's rows on the device.
    void live.authServer().signOut();
  }
  apply(change);
}

/** The session now, for code outside a render (an effect or a press). */
export function getSession(): Session {
  return current;
}

/** Calls `listener` after every session change, for code outside React (server adapters). Returns the unsubscribe. */
export function subscribeSession(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useSession(): Session {
  return useSyncExternalStore(
    subscribeSession,
    () => current,
    () => current
  );
}

// Server build with the switch on: copy the server's facts in whenever the sign-in changes.
if (fromServer && live) {
  const auth = live.authServer();
  let lastUser: string | null = null;
  // The facts object last copied in. The auth server publishes again on every token refresh with the same cached
  // facts; copying them again would undo a newer read by the plan store (refreshPlanFacts after a purchase or on
  // the Pro ends card sets plan, proPeriod and proEndsInDays). A new facts object is a fresh server read, so it wins.
  let lastFacts: object | null = null;
  auth.subscribe((snap) => {
    if (snap.stage === 'loading') return;
    const userId = snap.auth.status === 'signed-in' ? snap.auth.userId : null;
    const change: Partial<Session> = { signedIn: snap.stage === 'ready' };
    if (userId === null || (lastUser !== null && userId !== lastUser)) {
      // Signed out, or a different person: nothing of the last person stays on screen.
      Object.assign(change, SIGNED_OUT_FACTS, {
        signedIn: userId !== null && snap.stage === 'ready',
        workoutInProgress: false,
        ...dayAtStart(startGroupsFor(current.startGroups)),
        pickedToday: {},
        pickedExercises: [],
        loadedExercises: [],
        picksBefore: null,
        unfinishedEarlier: false,
        lastScreen: '',
        trail: [],
        plannedDays: {},
        plannedSaved: {},
      });
    }
    if (snap.facts && (snap.facts !== lastFacts || userId !== lastUser)) Object.assign(change, snap.facts);
    lastFacts = snap.facts;
    lastUser = userId;
    apply(change);
  });
  auth.start();
}
