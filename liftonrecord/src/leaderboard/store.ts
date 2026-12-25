/**
 * What the Leaderboard and the Weight class sheet remember while the app is open (GYM-68, GYM-71, GYM-152, GYM-191).
 * Reset on reload, like the rest of the stand-in.
 *
 * Switch on (server wave 2): the ranked list comes from the server's leaderboard() call (./server.ts), and the
 * saved parts (the world switches, the ticked and starred classes (GYM-71.1) and the opening sort (GYM-191))
 * are the person's leaderboard_prefs row, saved through the sync engine. Switch off: stand-in ranks (./data.ts).
 */

import { useEffect, useMemo, useSyncExternalStore } from 'react';

import { getProfile, setProfile, useProfile, type Profile } from '@/profile/store';
import { useLatestWeighIn } from '@/stats/store';

import { myClassFrom } from './my-class';
import { openingRange, rank, ranges, standInMe, type Choices, type MyPrivacy, type Ranking, type SortColumn } from './data';
import type { Prefs, RankingAsk } from './server';

/** The server adapter in a server build, else null (the stand-in stays). */
// The test is written inline (not through @/server/gate) so the minifier drops this branch in a switch-off build.
const live: typeof import('./server') | null = process.env.EXPO_PUBLIC_USE_SERVER === '1'
  ? // eslint-disable-next-line @typescript-eslint/no-require-imports
    require('./server')
  : null;

function serverMode(): boolean {
  return live !== null && live.switchOn();
}

/**
 * The person's own weight class (the "yours" mark). Switch off: the stand-in body weight, as before. Switch on: the
 * class of the newest body_weight_logs row (read by Stats), 'log-weight' when none is logged, null while it is read.
 */
export function useMyClass(): number | 'log-weight' | null {
  const weighIns = useProfile().weighIns.length;
  const latest = useLatestWeighIn(String(weighIns));
  return myClassFrom(serverMode(), standInMe.bodyWeight, latest);
}

/** The Settings choice "Leaderboard opens sorted by" (GYM-191), kept on Profile (@/profile/store), as a column here. */
export function openingSortFrom(setting: Profile['leaderboardSort']): SortColumn {
  return setting === 'ratio' ? 'ratio' : 'moved';
}

/**
 * The three privacy switches have one home, Profile's "What the world can see" (@/profile/store), so a change
 * on either screen shows on the other (joining pass).
 */
export function privacyFrom(profile: Profile): MyPrivacy {
  return { world: profile.world.world, inClasses: profile.world.weightClass, showRatio: profile.world.ratio };
}

export function useMyPrivacy(): MyPrivacy {
  return privacyFrom(useProfile());
}

export function setMyPrivacy(change: Partial<MyPrivacy>) {
  const world = { ...getProfile().world };
  if (change.world !== undefined) world.world = change.world;
  if (change.inClasses !== undefined) world.weightClass = change.inClasses;
  if (change.showRatio !== undefined) world.ratio = change.showRatio;
  setProfile({ world });
  saveLeaderboardPrefs();
}

export type LeaderboardState = Choices & {
    /** The opening sort setting last put in place, so a change on Profile takes effect the next time the Leaderboard opens. */
    appliedOpeningSort: SortColumn;
    /** Exercises added from the Pick an exercise sheet, kept as Compare on buttons while the app is open. */
    added: string[];
    /** Weight classes starred on 7a. Only a saved marker; never changes the ranks (GYM-152). */
    starredClasses: number[];
    /** The class chooser under the weight class box is open. */
    chooserOpen: boolean;
    /** The person came from a finished workout (GYM-78, GYM-145): Back to Stats, Finish, Ask the AI coach, Done. */
    afterWorkout: boolean;
    /** Switch on: the server's last answer and which choices it was for. */
    liveRanking: { key: string; ranking: Ranking } | null;
    /** Switch on: why the list could not load, or null. */
    liveError: string | null;
  };

let current: LeaderboardState = {
  scope: 'friends',
  ageGroup: 'all',
  exercise: 'all',
  rangeIndex: openingRange,
  classes: [],
  sort: openingSortFrom(getProfile().leaderboardSort),
  appliedOpeningSort: openingSortFrom(getProfile().leaderboardSort),
  direction: 'desc',
  added: [],
  starredClasses: [],
  chooserOpen: false,
  afterWorkout: false,
  liveRanking: null,
  liveError: null,
};

const listeners = new Set<() => void>();

export function setLeaderboard(change: Partial<LeaderboardState>) {
  current = { ...current, ...change };
  listeners.forEach((listener) => listener());
  if (change.classes !== undefined || change.starredClasses !== undefined) saveLeaderboardPrefs();
}

export function getLeaderboard(): LeaderboardState {
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useLeaderboard(): LeaderboardState {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => current
  );
}

/** When the Leaderboard opens: the opening sort from Profile, if it changed since it was last put in place. */
export function applyOpeningSort() {
  const wanted = openingSortFrom(getProfile().leaderboardSort);
  if (wanted !== current.appliedOpeningSort) setLeaderboard({ sort: wanted, direction: 'desc', appliedOpeningSort: wanted });
  // Switch on: the first opening loads the saved choices; later ones send any change made on Profile.
  const me = live?.connection()?.me ?? null;
  if (me && prefsLoadedFor !== me) void loadLeaderboardPrefs();
  else saveLeaderboardPrefs();
}

// ---- The server (switch on) ----

/** The choices as the server's leaderboard() call takes them. */
export function rankingAsk(choices: Choices): RankingAsk {
  return {
    scope: choices.scope,
    exercise: choices.exercise,
    rangeKey: ranges[choices.rangeIndex]?.key ?? '90d',
    classes: choices.classes,
    ageGroup: choices.ageGroup,
    sort: choices.sort,
    direction: choices.direction,
  };
}

let asking = 0;

/** Asks the server for the list for these choices; the newest question wins. */
async function fetchRanking(key: string, ask: RankingAsk, myName: string, plan: 'free' | 'pro') {
  const link = live?.connection();
  if (!link || !live) return;
  asking += 1;
  const mine = asking;
  try {
    const ranking = await live.loadRanking(link.db, ask, myName, plan);
    if (mine === asking) setLeaderboard({ liveRanking: { key, ranking }, liveError: null });
  } catch (error) {
    if (mine === asking) setLeaderboard({ liveError: error instanceof Error ? error.message : 'The leaderboard could not load. Try again.' });
  }
}

/**
 * The ranked list for the screen. Switch off: the stand-in ranks, worked out here. Switch on: the server's
 * answer for these choices (an empty list while it is on its way; Free never asks, GYM-150).
 */
export function useRanking(state: LeaderboardState, privacy: MyPrivacy, myName: string, plan: 'free' | 'pro'): Ranking {
  const onServer = serverMode();
  const standIn = useMemo(
    () => (onServer ? null : rank(state, privacy, myName)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onServer, state.scope, state.ageGroup, state.exercise, state.rangeIndex, state.classes, state.sort, state.direction, privacy.world, privacy.inClasses, privacy.showRatio, myName]
  );
  const ask = rankingAsk(state);
  // The privacy switches are part of the key: turning one off must show at once (the server applies them).
  const key = JSON.stringify([ask, privacy, myName, plan]);
  useEffect(() => {
    if (onServer) void fetchRanking(key, rankingAsk(getLeaderboard()), myName, plan);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onServer, key]);
  if (standIn) return standIn;
  const answer = state.liveRanking;
  return answer && answer.key === key ? answer.ranking : (live?.emptyRanking(ask) ?? { rows: [], myHeld: 0, sort: 'moved' });
}

/** Whose saved choices are loaded; null until the first load. */
let prefsLoadedFor: string | null = null;
let lastSaved = '';

function currentPrefs(): Prefs {
  const profile = getProfile();
  return {
    world: profile.world.world,
    weightClass: profile.world.weightClass,
    ratio: profile.world.ratio,
    ageGroup: profile.world.ageGroup,
    tickedClasses: current.classes,
    starredClasses: current.starredClasses,
    openingSort: openingSortFrom(profile.leaderboardSort),
  };
}

/** Switch on: puts the saved leaderboard_prefs row in place (Profile's switches and the classes). */
export async function loadLeaderboardPrefs() {
  const link = live?.connection();
  if (!link || !live) return;
  try {
    const saved = await live.loadPrefs(link.db, link.me);
    prefsLoadedFor = link.me;
    if (!saved) {
      lastSaved = JSON.stringify(currentPrefs());
      return;
    }
    const profile = getProfile();
    setProfile({
      world: { ...profile.world, world: saved.world, weightClass: saved.weightClass, ratio: saved.ratio, ageGroup: saved.ageGroup },
      leaderboardSort: saved.openingSort === 'ratio' ? 'ratio' : 'weight',
    });
    lastSaved = JSON.stringify(saved);
    current = { ...current, classes: saved.tickedClasses, starredClasses: saved.starredClasses };
    listeners.forEach((listener) => listener());
    applyOpeningSort();
  } catch {
    // No signal: the choices on this device stay; the next opening tries again.
  }
}

/** Switch on: saves the choices when they changed (sync engine, sent later when offline). Off: nothing. */
export function saveLeaderboardPrefs() {
  if (!live || prefsLoadedFor === null) return;
  const link = live.connection();
  if (!link || !link.engine || link.me !== prefsLoadedFor) return;
  const prefs = currentPrefs();
  const text = JSON.stringify(prefs);
  if (text === lastSaved) return;
  lastSaved = text;
  void live.savePrefs(link.engine, link.me, prefs);
}

/** Tapping a column heading: sort by it, or flip the order when it is already in use (GYM-191). */
export function tapHeading(column: SortColumn) {
  // On All exercises the list is always sorted by weight moved (GYM-191), so that is the sort in use there.
  const inUse: SortColumn = current.exercise === 'all' ? 'moved' : current.sort;
  if (inUse === column) setLeaderboard({ sort: column, direction: current.direction === 'desc' ? 'asc' : 'desc' });
  else setLeaderboard({ sort: column, direction: 'desc' });
}

/** A picked exercise becomes a Compare on button and is selected (GYM-132). */
export function compareOn(id: string, starred: string[]) {
  const added = id === 'all' || starred.includes(id) || current.added.includes(id) ? current.added : [...current.added, id];
  setLeaderboard({ exercise: id, added });
}

export function toggledNumber(list: number[], value: number): number[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value].sort((a, b) => a - b);
}
