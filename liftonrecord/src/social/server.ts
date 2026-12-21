/**
 * Social on the server (server wave 2, stream s10). Only social/store.ts loads this file, and only in a server
 * build: `process.env.EXPO_PUBLIC_USE_SERVER === '1' ? require('./server') : null`. With the switch off none of it is in the bundle.
 *
 * Every call goes through a small Supabase-like object (SocialDb) so node unit tests can pass a fake
 * (social/server.test.ts). In the app it is the one Supabase client from src/server/client.ts.
 *
 * Calls (migrations 4010, 4020, 4030, 4040, 9020, 9030, 9060):
 * - my_friends, find_people, send_friend_request, respond_friend_request, undo_decline, remove_friend,
 *   block_user, unblock_user, friend_sharing, friend_workouts (friendships and blocks);
 * - activity_feed, kudos rows (insert to give, delete to take back), activity_posts.removed_at (Remove);
 * - new_invite_code, redeem_invite_code, invite_codes (own working code);
 * - post_photo_comparison, remove_photo_post (photo comparison posts);
 * - profile_cards for names (every signed-in person may read every card; nothing private is on a card).
 * Contacts, Facebook and Google matching keep their stand-ins (no match_contacts call yet).
 *
 * The activity_posts payload is loose jsonb. The app reads these keys, the same as the stand-in Post shape:
 * record {exercise, lift}; workout {title, detail}; streak {days}; shared {what, title, exercises:[{name, sets,
 * reps, weight?}], saves, with_weights}.
 */

import type { Post, PostExercise, Sharing } from './stand-in';

// ---- the Supabase-like object --------------------------------------------------------------------------------

export type DbError = { message: string; code?: string; hint?: string; details?: string } | null;
export type DbAnswer<T = unknown> = { data: T | null; error: DbError };

/** The part of a supabase-js query builder this file uses. Every builder is awaited for a DbAnswer. */
export interface Query extends PromiseLike<DbAnswer> {
  select(columns: string): Query;
  insert(values: Record<string, unknown>): Query;
  update(values: Record<string, unknown>): Query;
  delete(): Query;
  eq(column: string, value: unknown): Query;
  is(column: string, value: null): Query;
  in(column: string, values: unknown[]): Query;
  limit(count: number): Query;
}

export interface SocialDb {
  rpc(fn: string, args?: Record<string, unknown>): PromiseLike<DbAnswer>;
  from(table: string): Query;
}

/** A refused or failed call, with words to show the person. */
export class SocialError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'SocialError';
  }
}

/** Plain words for the codes the social functions raise. */
const WORDS: Record<string, string> = {
  offline: 'No connection. Try again when you have a signal.',
  not_allowed: 'That cannot be done.',
  not_found: 'That person is no longer on Lift On Record.',
  not_signed_in: 'Sign in first.',
  no_request: 'That request is no longer there.',
  invalid_code: 'That invite code does not work. Ask your friend for a new one.',
  own_code: 'That is your own invite code.',
  pro_only: 'Posting a photo comparison is part of Pro.',
  needs_permission: 'Allow photo comparisons in Progress photos first.',
  not_your_photos: 'Pick two of your own photos.',
  different_poses: 'Pick two photos of the same pose.',
  failed: 'Something went wrong. Try again.',
};

/** Turns a Supabase error into a SocialError with plain words. */
export function socialError(error: NonNullable<DbError>): SocialError {
  const text = `${error.message ?? ''}`;
  const known = Object.keys(WORDS).find((code) => code !== 'failed' && code !== 'offline' && text === code);
  if (known) return new SocialError(known, WORDS[known]);
  if (/fetch|network|offline|timed? ?out/i.test(text) || error.code === 'offline') return new SocialError('offline', WORDS.offline);
  return new SocialError('failed', WORDS.failed);
}

async function call<T>(db: SocialDb, fn: string, args?: Record<string, unknown>): Promise<T> {
  let answer: DbAnswer;
  try {
    answer = await db.rpc(fn, args);
  } catch {
    throw new SocialError('offline', WORDS.offline);
  }
  if (answer.error) throw socialError(answer.error);
  return answer.data as T;
}

async function run<T>(query: Query): Promise<T> {
  let answer: DbAnswer;
  try {
    answer = await query;
  } catch {
    throw new SocialError('offline', WORDS.offline);
  }
  if (answer.error) throw socialError(answer.error);
  return answer.data as T;
}

// ---- people ----------------------------------------------------------------------------------------------

/** What anyone signed in sees of a person: name and number, and a picture path while they are Pro. */
export type Card = { id: string; profileName: string; avatarPath: string | null };

type CardRow = { id: string; profile_name: string; tag_number: number; avatar_path: string | null };

/** "Jordan#0412": the name and the number with four digits, as the rest of the app shows it. */
export function fullName(name: string, tag: number): string {
  return `${name}#${String(tag).padStart(4, '0')}`;
}

function toCard(row: CardRow): Card {
  return { id: row.id, profileName: fullName(row.profile_name, row.tag_number), avatarPath: row.avatar_path ?? null };
}

/** Names for these people. Unknown ids are left out. */
export async function loadCards(db: SocialDb, ids: string[]): Promise<Record<string, Card>> {
  const wanted = Array.from(new Set(ids.filter(Boolean)));
  if (wanted.length === 0) return {};
  const rows = (await run<CardRow[]>(db.from('profile_cards').select('id, profile_name, tag_number, avatar_path').in('id', wanted))) ?? [];
  const cards: Record<string, Card> = {};
  for (const row of rows) cards[row.id] = toCard(row);
  return cards;
}

/** Friend search (GYM-158). The server leaves out people who turned off being found, and blocks either way. */
export async function findPeople(db: SocialDb, text: string, howMany = 20): Promise<Card[]> {
  const q = text.trim();
  if (q.length < 2) return [];
  const rows = (await call<CardRow[]>(db, 'find_people', { q, how_many: howMany })) ?? [];
  return rows.map(toCard);
}

// ---- friends ---------------------------------------------------------------------------------------------

export type Friends = { friends: string[]; incoming: string[]; sent: string[] };

/** Friends, requests to me (oldest first) and requests I sent. A request I declined is never listed. */
export async function loadFriends(db: SocialDb): Promise<Friends> {
  const rows = (await call<{ other_id: string; state: string }[]>(db, 'my_friends')) ?? [];
  const out: Friends = { friends: [], incoming: [], sent: [] };
  for (const row of rows) {
    if (row.state === 'friend') out.friends.push(row.other_id);
    else if (row.state === 'incoming') out.incoming.push(row.other_id);
    else if (row.state === 'sent') out.sent.push(row.other_id);
  }
  return out;
}

/** The people I blocked (only my own blocks are readable). */
export async function loadBlocked(db: SocialDb): Promise<string[]> {
  const rows = (await run<{ blocked_id: string }[]>(db.from('blocks').select('blocked_id'))) ?? [];
  return rows.map((row) => row.blocked_id);
}

/** 'friends' when they had already asked me (asking back makes us friends), else 'sent'. */
export async function sendFriendRequest(db: SocialDb, id: string): Promise<'sent' | 'friends'> {
  const answer = await call<string>(db, 'send_friend_request', { target: id });
  return answer === 'friends' ? 'friends' : 'sent';
}

export async function respondFriendRequest(db: SocialDb, id: string, accept: boolean): Promise<void> {
  await call(db, 'respond_friend_request', { other: id, accept });
}

/** True when the decline was undone (the server allows about a minute). */
export async function undoDecline(db: SocialDb, id: string): Promise<boolean> {
  return Boolean(await call<boolean>(db, 'undo_decline', { other: id }));
}

export async function removeFriend(db: SocialDb, id: string): Promise<boolean> {
  return Boolean(await call<boolean>(db, 'remove_friend', { other: id }));
}

export async function blockUser(db: SocialDb, id: string): Promise<void> {
  await call(db, 'block_user', { other: id });
}

export async function unblockUser(db: SocialDb, id: string): Promise<boolean> {
  return Boolean(await call<boolean>(db, 'unblock_user', { other: id }));
}

// ---- a friend's profile page (GYM-161, GYM-20) ----------------------------------------------------------

export type FriendPage = { sharing: Sharing; shown: Partial<Record<keyof Sharing, string>> };

type SharingRow = { workouts: boolean; stats: boolean; body_weight: boolean; photos: boolean; leaderboards: boolean };
type WorkoutRow = { id: string; day: string; name: string | null; status: string };

/**
 * What a friend turned on, with a line for workouts from friend_workouts. Null when they are not a friend
 * (friend_sharing gives no row), so the page says the profile is not available.
 */
export async function loadFriendPage(db: SocialDb, id: string, today = new Date()): Promise<FriendPage | null> {
  const rows = (await call<SharingRow[]>(db, 'friend_sharing', { other: id })) ?? [];
  const row = rows[0];
  if (!row) return null;
  const sharing: Sharing = {
    workouts: Boolean(row.workouts),
    stats: Boolean(row.stats),
    bodyWeight: Boolean(row.body_weight),
    photos: Boolean(row.photos),
    leaderboards: Boolean(row.leaderboards),
  };
  const shown: FriendPage['shown'] = {};
  if (sharing.workouts) {
    const workouts = (await call<WorkoutRow[]>(db, 'friend_workouts', { friend: id, p_days: 7 })) ?? [];
    const recent = workouts.filter((w) => daysBetween(w.day, today) < 7).length;
    shown.workouts = recent === 1 ? '1 workout in the last 7 days' : `${recent} workouts in the last 7 days`;
  }
  if (sharing.photos) shown.photos = 'Posts comparisons to friends';
  if (sharing.leaderboards) shown.leaderboards = 'Joined friend leaderboards';
  return { sharing, shown };
}

function daysBetween(day: string, today: Date): number {
  const then = Date.parse(`${day}T00:00:00Z`);
  const now = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  return Math.round((now - then) / 86400000);
}

// ---- activity (GYM-87, GYM-25, GYM-205) -----------------------------------------------------------------

type FeedRow = {
  post_id: string;
  kind: string;
  author_id: string;
  payload: Record<string, unknown> | null;
  pose: string | null;
  last_taken_on: string | null;
  today_taken_on: string | null;
  posted_at: string;
  kudos_count: number | string;
  kudos_by_me: boolean;
};

export type Feed = { posts: Post[]; kudosByMe: string[]; authors: string[]; oldest: string | null };

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Sep 1" from "2026-09-01". */
export function shortDay(day: string | null): string {
  if (!day) return '';
  const [, m, d] = day.split('-').map(Number);
  return `${MONTHS[(m || 1) - 1]} ${d || 1}`;
}

/** "Just now", "12 min ago", "2 h ago", "Yesterday", "3 days ago", then the day. */
export function whenText(at: string, now = Date.now()): string {
  const minutes = Math.max(0, Math.floor((now - Date.parse(at)) / 60000));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return shortDay(at.slice(0, 10));
}

const str = (value: unknown, fallback = '') => (typeof value === 'string' ? value : typeof value === 'number' ? String(value) : fallback);
const num = (value: unknown, fallback = 0) => {
  const n = typeof value === 'number' ? value : Number.parseFloat(str(value));
  return Number.isFinite(n) ? n : fallback;
};

function exercisesFrom(value: unknown): PostExercise[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    .map((item) => {
      const exercise: PostExercise = { name: str(item.name), sets: num(item.sets, 1), reps: num(item.reps, 1) };
      const weight = str(item.weight);
      if (weight) exercise.weight = weight;
      return exercise;
    })
    .filter((item) => item.name);
}

const POSES: Record<string, string> = { front: 'Front', side: 'Side', back: 'Back', flexed: 'Flexed' };

/**
 * One feed row as a Post. `kudos` on a Post is everyone else's kudos (the person's own is kept apart so it
 * can be taken back), so the person's own kudos comes off the count. Unknown kinds are skipped.
 */
export function toPost(row: FeedRow, me: string | null, now = Date.now()): Post | null {
  const p = row.payload ?? {};
  const own = Boolean(row.kudos_by_me);
  const base = {
    id: row.post_id,
    author: me && row.author_id === me ? 'me' : row.author_id,
    when: whenText(row.posted_at, now),
    kudos: Math.max(0, num(row.kudos_count) - (own ? 1 : 0)),
  };
  switch (row.kind) {
    case 'record':
      return { ...base, kind: 'record', exercise: str(p.exercise), lift: str(p.lift) };
    case 'workout':
      return { ...base, kind: 'workout', title: str(p.title, 'Finished a workout'), detail: str(p.detail) };
    case 'streak':
      return { ...base, kind: 'streak', days: num(p.days, 1) };
    case 'shared': {
      const what = str(p.what);
      return {
        ...base,
        kind: 'shared',
        what: what === 'workout' || what === 'rep scheme' ? what : 'routine',
        title: str(p.title, 'Shared workout'),
        exercises: exercisesFrom(p.exercises),
        saves: num(p.saves),
        withWeights: Boolean(p.with_weights ?? p.withWeights),
      };
    }
    case 'photos':
      return {
        ...base,
        kind: 'photos',
        pose: POSES[row.pose ?? ''] ?? 'Front',
        before: shortDay(row.last_taken_on),
        after: shortDay(row.today_taken_on),
      };
    default:
      return null;
  }
}

/** The newest posts I may see (own and friends'), and which of them I gave kudos to. */
export async function loadFeed(db: SocialDb, me: string | null, before?: string, now = Date.now()): Promise<Feed> {
  const args: Record<string, unknown> = { max_rows: 30 };
  if (before) args.before = before;
  const rows = (await call<FeedRow[]>(db, 'activity_feed', args)) ?? [];
  const posts: Post[] = [];
  const kudosByMe: string[] = [];
  const authors = new Set<string>();
  for (const row of rows) {
    const post = toPost(row, me, now);
    if (!post) continue;
    posts.push(post);
    if (row.kudos_by_me) kudosByMe.push(post.id);
    if (post.author !== 'me') authors.add(post.author);
  }
  return { posts, kudosByMe, authors: Array.from(authors), oldest: rows.length ? rows[rows.length - 1].posted_at : null };
}

/** Give or take back kudos. Photo comparison posts and activity posts use different columns. */
export async function setKudos(db: SocialDb, me: string, post: Pick<Post, 'id' | 'kind'>, give: boolean): Promise<void> {
  const column = post.kind === 'photos' ? 'photo_post_id' : 'activity_post_id';
  if (give) await run(db.from('kudos').insert({ [column]: post.id }));
  else await run(db.from('kudos').delete().eq('user_id', me).eq(column, post.id));
}

/** Remove on the person's own post: gone for friends at once (GYM-205). */
export async function removePost(db: SocialDb, post: Pick<Post, 'id' | 'kind'>, now = new Date()): Promise<void> {
  if (post.kind === 'photos') await call(db, 'remove_photo_post', { post: post.id });
  else await run(db.from('activity_posts').update({ removed_at: now.toISOString() }).eq('id', post.id));
}

/** Post a photo comparison to friends (Pro, with photo permission). Gives the new post id. */
export async function postPhotoComparison(db: SocialDb, lastId: string, todayId: string): Promise<string> {
  return String(await call<string>(db, 'post_photo_comparison', { last_id: lastId, today_id: todayId }));
}

// ---- invite codes (GYM-160, GYM-20.6) -------------------------------------------------------------------

/** My working invite code; a first one is made when there is none. */
export async function loadInviteCode(db: SocialDb): Promise<string> {
  const rows = (await run<{ code: string }[]>(db.from('invite_codes').select('code').is('revoked_at', null).limit(1))) ?? [];
  if (rows[0]?.code) return rows[0].code;
  return newInviteCode(db);
}

/** A new code; the old code and link stop working at once. */
export async function newInviteCode(db: SocialDb): Promise<string> {
  return String(await call<string>(db, 'new_invite_code'));
}

/** Using a friend's code sends them a friend request ('friends' when they had already asked). */
export async function redeemInviteCode(db: SocialDb, code: string): Promise<'sent' | 'friends'> {
  const answer = await call<string>(db, 'redeem_invite_code', { code_text: code });
  return answer === 'friends' ? 'friends' : 'sent';
}

// ---- the app's own client --------------------------------------------------------------------------------

/** True when the build's switch is on and the address and key are set (a half-filled .env stays on stand-ins). */
export function switchOn(): boolean {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { isServerOn } = require('../server/switch') as typeof import('../server/switch');
  return isServerOn();
}

/** The Supabase client as a SocialDb and the signed-in id, or null (switch off, or nobody signed in). */
export function connection(): { db: SocialDb; me: string } | null {
  if (!switchOn()) return null;
  // Loaded on first use so this file stays loadable in node unit tests.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { getSupabase } = require('../server/client') as typeof import('../server/client');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { currentUserId } = require('../server/auth') as typeof import('../server/auth');
  const client = getSupabase();
  const me = currentUserId();
  if (!client || !me) return null;
  return { db: client as unknown as SocialDb, me };
}
