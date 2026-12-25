/**
 * The Leaderboard on the server (server wave 2, stream s10). Only leaderboard/store.ts loads this file, and only
 * in a server build: `process.env.EXPO_PUBLIC_USE_SERVER === '1' ? require('./server') : null`. With the switch off none of it is in the bundle.
 *
 * - Ranks come from public.leaderboard(scope, exercise, range_name, classes, age_group_key, sort, direction)
 *   (migration 4070), which applies every privacy switch when it is read. A Free caller gets no rows at all
 *   (GYM-150); the screen shows the locked card and this file does not even ask.
 * - Names come from profile_cards (name and number only). Body weight, class and birth year never leave the server.
 * - The person's choices (the world switches, ticked and starred classes, the opening sort) are the one
 *   leaderboard_prefs row, written through the sync engine so a change made offline is sent later.
 *
 * Node unit tests pass a fake Supabase (leaderboard/server.test.ts).
 */

import type { RankedRow, Ranking, SortColumn, SortDirection } from './data';

export type DbError = { message: string; code?: string } | null;
export type DbAnswer<T = unknown> = { data: T | null; error: DbError };

export interface Query extends PromiseLike<DbAnswer> {
  select(columns: string): Query;
  in(column: string, values: unknown[]): Query;
  eq(column: string, value: unknown): Query;
  limit(count: number): Query;
}

export interface LeaderboardDb {
  rpc(fn: string, args?: Record<string, unknown>): PromiseLike<DbAnswer>;
  from(table: string): Query;
}

/** What the board asks for. rangeKey is the range's key ('90d'), classes are top weights. */
export type RankingAsk = {
  scope: 'friends' | 'world';
  exercise: string;
  rangeKey: string;
  classes: number[];
  ageGroup: string;
  sort: SortColumn;
  direction: SortDirection;
};

type RankRow = {
  rank: number | string;
  user_id: string;
  is_me: boolean;
  best_weight: number | string | null;
  best_reps: number | null;
  moved: number | string | null;
  ratio: number | string | null;
  ratio_hidden: boolean;
  held_count: number | null;
};

type CardRow = { id: string; profile_name: string; tag_number: number };

export class LeaderboardError extends Error {
  constructor(
    readonly code: 'offline' | 'failed',
    message: string,
  ) {
    super(message);
    this.name = 'LeaderboardError';
  }
}

function errorFrom(error: NonNullable<DbError>): LeaderboardError {
  return /fetch|network|offline|timed? ?out/i.test(error.message ?? '')
    ? new LeaderboardError('offline', 'No connection. The leaderboard shows once you have a signal.')
    : new LeaderboardError('failed', 'The leaderboard could not load. Try again.');
}

async function answer<T>(promise: PromiseLike<DbAnswer>): Promise<T> {
  let got: DbAnswer;
  try {
    got = await promise;
  } catch {
    throw new LeaderboardError('offline', 'No connection. The leaderboard shows once you have a signal.');
  }
  if (got.error) throw errorFrom(got.error);
  return got.data as T;
}

const n = (value: number | string | null | undefined) => {
  const parsed = typeof value === 'number' ? value : Number.parseFloat(String(value ?? ''));
  return Number.isFinite(parsed) ? parsed : 0;
};

/** The function's arguments, by their real names. On All exercises the server always sorts by weight moved. */
export function rankingArgs(ask: RankingAsk): Record<string, unknown> {
  return {
    scope: ask.scope,
    exercise: ask.exercise,
    range_name: ask.rangeKey,
    classes: [...ask.classes].sort((a, b) => a - b),
    age_group_key: ask.scope === 'world' ? ask.ageGroup : 'all',
    sort: ask.exercise === 'all' ? 'moved' : ask.sort,
    direction: ask.direction,
  };
}

/** One server row as a RankedRow. A hidden ratio is a dash ('hidden'); All exercises has no ratio column. */
export function toRankedRow(row: RankRow, names: Record<string, string>, myName: string, allExercises: boolean): RankedRow {
  const isMe = Boolean(row.is_me);
  const ratio: RankedRow['ratio'] = allExercises ? null : row.ratio_hidden && !isMe ? 'hidden' : row.ratio == null ? 'hidden' : n(row.ratio);
  return {
    rank: n(row.rank),
    id: isMe ? 'me' : row.user_id,
    name: isMe ? myName : (names[row.user_id] ?? 'Someone'),
    isMe,
    bestWeight: n(row.best_weight),
    bestReps: n(row.best_reps),
    moved: n(row.moved),
    ratio,
  };
}

/** The empty board: what a Free account gets (GYM-150), and what shows while the first answer is on its way. */
export function emptyRanking(ask: Pick<RankingAsk, 'exercise' | 'sort'>): Ranking {
  return { rows: [], myHeld: 0, sort: ask.exercise === 'all' ? 'moved' : ask.sort };
}

/** The ranked list for these choices, in the server's order. Free gets no rows and no call. */
export async function loadRanking(db: LeaderboardDb, ask: RankingAsk, myName: string, plan: 'free' | 'pro'): Promise<Ranking> {
  if (plan !== 'pro') return emptyRanking(ask);
  const rows = (await answer<RankRow[]>(db.rpc('leaderboard', rankingArgs(ask)))) ?? [];
  const others = Array.from(new Set(rows.filter((row) => !row.is_me).map((row) => row.user_id)));
  const names: Record<string, string> = {};
  if (others.length > 0) {
    const cards = (await answer<CardRow[]>(db.from('profile_cards').select('id, profile_name, tag_number').in('id', others))) ?? [];
    for (const card of cards) names[card.id] = `${card.profile_name}#${String(card.tag_number).padStart(4, '0')}`;
  }
  const all = ask.exercise === 'all';
  const ranked = rows.map((row) => toRankedRow(row, names, myName, all)).sort((a, b) => a.rank - b.rank);
  const mine = rows.find((row) => row.is_me);
  return { rows: ranked, myHeld: mine ? n(mine.held_count) : 0, sort: all ? 'moved' : ask.sort };
}

// ---- leaderboard_prefs -----------------------------------------------------------------------------------

/** The person's leaderboard choices, as the app keeps them. */
export type Prefs = {
  world: boolean;
  weightClass: boolean;
  ratio: boolean;
  ageGroup: boolean;
  tickedClasses: number[];
  starredClasses: number[];
  openingSort: SortColumn;
};

type PrefsRow = {
  user_id: string;
  world: boolean;
  weight_class: boolean;
  ratio: boolean;
  age_group: boolean;
  ticked_classes: number[] | null;
  starred_classes: number[] | null;
  opening_sort: string;
};

const validClasses = (list: number[] | null | undefined) =>
  Array.from(new Set((list ?? []).filter((c) => Number.isInteger(c) && c >= 100 && c <= 500 && c % 10 === 0))).sort((a, b) => a - b);

export function prefsFromRow(row: PrefsRow): Prefs {
  return {
    world: Boolean(row.world),
    weightClass: Boolean(row.weight_class),
    ratio: Boolean(row.ratio),
    ageGroup: Boolean(row.age_group),
    tickedClasses: validClasses(row.ticked_classes),
    starredClasses: validClasses(row.starred_classes),
    openingSort: row.opening_sort === 'ratio' ? 'ratio' : 'moved',
  };
}

/** The row to save. The device id of a leaderboard_prefs row is the person's id (sync/rules.ts). */
export function prefsRow(userId: string, prefs: Prefs) {
  return {
    id: userId,
    user_id: userId,
    world: prefs.world,
    weight_class: prefs.weightClass,
    ratio: prefs.ratio,
    age_group: prefs.ageGroup,
    ticked_classes: validClasses(prefs.tickedClasses),
    starred_classes: validClasses(prefs.starredClasses),
    opening_sort: prefs.openingSort,
  };
}

/** The saved choices, or null when the person never saved any (everything off, the defaults). */
export async function loadPrefs(db: LeaderboardDb, userId: string): Promise<Prefs | null> {
  const rows = (await answer<PrefsRow[]>(
    db.from('leaderboard_prefs').select('user_id, world, weight_class, ratio, age_group, ticked_classes, starred_classes, opening_sort').eq('user_id', userId).limit(1)
  )) ?? [];
  return rows[0] ? prefsFromRow(rows[0]) : null;
}

/** The part of the sync engine this file uses. */
export type PrefsWriter = { write(table: string, values: Record<string, unknown>): Promise<unknown> };

/** Saves the choices on the device and queues them for the server (newest wins). */
export function savePrefs(engine: PrefsWriter, userId: string, prefs: Prefs) {
  return engine.write('leaderboard_prefs', prefsRow(userId, prefs));
}

// ---- the app's own client --------------------------------------------------------------------------------

/** True when the build's switch is on and the address and key are set. */
export function switchOn(): boolean {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { isServerOn } = require('../server/switch') as typeof import('../server/switch');
  return isServerOn();
}

/** The Supabase client, the sync engine and the signed-in id, or null (switch off, or nobody signed in). */
export function connection(): { db: LeaderboardDb; engine: PrefsWriter | null; me: string } | null {
  if (!switchOn()) return null;
  // Loaded on first use so this file stays loadable in node unit tests.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { getSupabase } = require('../server/client') as typeof import('../server/client');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { currentUserId } = require('../server/auth') as typeof import('../server/auth');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { getSync } = require('../sync') as typeof import('../sync');
  const client = getSupabase();
  const me = currentUserId();
  if (!client || !me) return null;
  return { db: client as unknown as LeaderboardDb, engine: getSync() as PrefsWriter | null, me };
}
