/**
 * Social state (screen 8 and 8a): friends, friend requests, kudos, saved copies, what each way of
 * finding friends turned up, and the short message at the bottom of the screen.
 * Same pattern as src/state/today-workout.ts. Reset on reload.
 *
 * Switch off (the default): stand-in people and posts (./stand-in.ts) and nothing is sent anywhere.
 * Switch on (server wave 2): friends, requests, blocks, search, the activity feed, kudos and the invite code come
 * from the server through ./server.ts (GYM-20.1, GYM-158, GYM-159, GYM-160, GYM-204, GYM-205). Each button
 * changes the screen at once and sends the change; if the server refuses, the change is put back and the
 * short message says why. Contacts, Facebook and Google matching keep their stand-ins and find nobody yet.
 */

import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

import { exerciseByName } from '@/pick/library';
import { addSaved } from '@/pick/saved/saved-store';
import { setProfile } from '@/profile/store';

import {
  contactMatches,
  contactsNotOnApp,
  facebookMatches,
  googleMatches,
  manyPeople,
  people,
  personById,
  standInFriends,
  standInInviteCode,
  standInPosts,
  standInRequests,
  type Person,
  type Post,
  type Sharing,
} from './stand-in';
import type { Card, FriendPage, SocialDb } from './server';

/** The server adapter in a server build, else null (the stand-in stays). */
// The test is written inline (not through @/server/gate) so the minifier drops this branch in a switch-off build.
const live: typeof import('./server') | null = process.env.EXPO_PUBLIC_USE_SERVER === '1'
  ? // eslint-disable-next-line @typescript-eslint/no-require-imports
    require('./server')
  : null;

/** True in a server build with the switch on: the stand-in people and posts are not used. */
function serverMode(): boolean {
  return live !== null && live.switchOn();
}

/** The Supabase client and the signed-in id, or null (switch off, or nobody signed in yet). */
function connection(): { db: SocialDb; me: string } | null {
  return live ? live.connection() : null;
}

export type ConsentKind = 'contacts' | 'facebook' | 'google';

/**
 * What a way of finding friends has done this session.
 * 'declined' is Not now: the app does not bring the screen up by itself again this session (GYM-163).
 */
export type FinderState = 'unasked' | 'declined' | 'matched' | 'none' | 'refused';

export type Suggestion = {
  /** A person on Lift On Record, or a contact who is not (key starts with "contact:"). */
  key: string;
  personId?: string;
  contactName?: string;
  from: ConsentKind;
};

export type Notice = { id: number; text: string; undo?: () => void };

export type SocialState = {
  friends: string[];
  /** Incoming friend requests, oldest first. */
  incoming: string[];
  /** Requests this person sent that are not answered yet. */
  sent: string[];
  blocked: string[];
  posts: Post[];
  /** Posts this person gave kudos to. A second tap takes it back (GYM-87). */
  kudos: string[];
  /** Shared posts saved as an editable copy (GYM-25). Saved workouts (stream 3) will list them. */
  saved: string[];
  finders: Record<ConsentKind, FinderState>;
  /** Contacts not on Lift On Record who were sent the invite. */
  invited: string[];
  inviteCode: string;
  notice: Notice | null;
  /** The Share with friends screen shows once, the first time a friend is added (GYM-20, GYM-163). */
  shareAsked: boolean;
  /** Switch on: names of people from the server (profile_cards), by id. Empty with the switch off. */
  cards: Record<string, Card>;
  /** Switch on: the last friend search the server answered. */
  found: { query: string; ids: string[] } | null;
  /** Switch on: friends' profile pages as loaded (null: not available). */
  pages: Record<string, FriendPage | null>;
  /** Switch on: whose data this is, so another sign-in starts clean. */
  loadedFor: string | null;
};

/** What a test asked each finder to return, from the address. */
const outcomes: Record<ConsentKind, FinderState> = { contacts: 'matched', facebook: 'matched', google: 'matched' };

function startingState(): SocialState {
  const state: SocialState = {
    friends: [...standInFriends],
    incoming: [...standInRequests],
    sent: [],
    blocked: [],
    posts: [...standInPosts],
    kudos: [],
    saved: [],
    finders: { contacts: 'unasked', facebook: 'unasked', google: 'unasked' },
    invited: [],
    inviteCode: standInInviteCode,
    notice: null,
    shareAsked: true,
    cards: {},
    found: null,
    pages: {},
    loadedFor: null,
  };
  if (serverMode()) {
    // Everything comes from the server; the test address overrides are for the stand-in only.
    return { ...state, friends: [], incoming: [], posts: [], inviteCode: '', shareAsked: false };
  }
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const query = new URLSearchParams(window.location.search);
    const mode = query.get('social');
    if (mode === 'new' || mode === 'first') {
      state.friends = [];
      state.incoming = mode === 'first' ? ['sky'] : [];
      state.posts = [];
      state.shareAsked = false;
    }
    if (mode === 'many') {
      state.friends = [...state.friends, ...manyPeople.slice(0, 12).map((person) => person.id)];
      state.incoming = [...state.incoming, ...manyPeople.slice(12).map((person) => person.id)];
    }
    for (const kind of ['contacts', 'facebook', 'google'] as const) {
      const value = query.get(kind);
      if (value === 'none') outcomes[kind] = 'none';
      if (value === 'refused' && kind === 'contacts') outcomes[kind] = 'refused';
    }
  }
  return state;
}

let current: SocialState = startingState();
const listeners = new Set<() => void>();

function set(change: Partial<SocialState>) {
  current = { ...current, ...change };
  listeners.forEach((listener) => listener());
}

export function getSocial(): SocialState {
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useSocial(): SocialState {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => current
  );
}

// ---- The short message at the bottom (GYM-87: no button is silent) ----

let noticeTimer: ReturnType<typeof setTimeout> | undefined;
let noticeCount = 0;

/** Shows a short message. With an undo it stays about 10 seconds (GYM-204), else about 4. */
export function say(text: string, undo?: () => void) {
  if (noticeTimer) clearTimeout(noticeTimer);
  noticeCount += 1;
  const id = noticeCount;
  set({ notice: { id, text, undo } });
  noticeTimer = setTimeout(() => {
    if (current.notice?.id === id) set({ notice: null });
  }, undo ? 10000 : 4000);
}

export function clearNotice() {
  if (noticeTimer) clearTimeout(noticeTimer);
  set({ notice: null });
}

// ---- Friends ----

export function nameOf(id: string): string {
  return current.cards[id]?.profileName ?? personById(id)?.profileName ?? 'Someone';
}

const without = (list: string[], id: string) => list.filter((item) => item !== id);

// ---- Sending to the server (switch on) ----

type FriendLists = Pick<SocialState, 'friends' | 'incoming' | 'sent' | 'blocked'>;

function friendLists(): FriendLists {
  return { friends: current.friends, incoming: current.incoming, sent: current.sent, blocked: current.blocked };
}

/** Words for a failed call. */
function wordsFor(error: unknown): string {
  return error instanceof Error && error.name === 'SocialError' ? error.message : 'Something went wrong. Try again.';
}

/**
 * Sends a change that is already on screen. With the switch off, or nobody signed in, nothing is sent.
 * If the server refuses, `putBack` restores the screen and the short message says why.
 */
function send(task: (db: SocialDb, me: string) => Promise<unknown>, putBack?: () => void) {
  const link = connection();
  if (!link) return;
  task(link.db, link.me).catch((error: unknown) => {
    putBack?.();
    say(wordsFor(error));
  });
}

/** Loads friends, requests, blocks, the feed and the invite code from the server. Does nothing with the switch off. */
export async function refreshSocial(): Promise<void> {
  const link = connection();
  if (!link || !live) return;
  const { db, me } = link;
  if (current.loadedFor !== me) set({ ...startingState(), notice: current.notice, loadedFor: me });
  try {
    const [lists, blocked, feed, inviteCode] = await Promise.all([
      live.loadFriends(db),
      live.loadBlocked(db),
      live.loadFeed(db, me),
      current.inviteCode ? Promise.resolve(current.inviteCode) : live.loadInviteCode(db),
    ]);
    const ids = [...lists.friends, ...lists.incoming, ...lists.sent, ...feed.authors].filter((id) => !current.cards[id]);
    const cards = ids.length ? await live.loadCards(db, ids) : {};
    set({
      ...lists,
      blocked,
      posts: feed.posts,
      kudos: feed.kudosByMe,
      inviteCode,
      cards: { ...current.cards, ...cards },
      // The Share with friends screen is for the first friend ever: someone with friends was asked before.
      shareAsked: current.shareAsked || lists.friends.length > 0,
    });
  } catch (error) {
    say(wordsFor(error));
  }
}

export function sendRequest(id: string) {
  if (current.sent.includes(id) || current.friends.includes(id)) return;
  // A request from someone who already asked this person simply makes them friends.
  if (current.incoming.includes(id)) return;
  const before = friendLists();
  set({ sent: [...current.sent, id] });
  say(`Request sent to ${nameOf(id)}. You are friends once they accept.`);
  send(
    async (db) => {
      if (!live) return;
      const answer = await live.sendFriendRequest(db, id);
      if (answer === 'friends') {
        set({ sent: without(current.sent, id), friends: current.friends.includes(id) ? current.friends : [...current.friends, id] });
        say(`You and ${nameOf(id)} are now friends.`);
      }
    },
    () => set({ sent: before.sent })
  );
}

/** Accept a request. True when this was the first friend and Share with friends should show now. */
export function acceptRequest(id: string): boolean {
  if (!current.incoming.includes(id)) return false;
  const before = friendLists();
  const first = current.friends.length === 0 && !current.shareAsked;
  set({ incoming: without(current.incoming, id), friends: [...current.friends, id], shareAsked: current.shareAsked || first });
  say(`You and ${nameOf(id)} are now friends.`);
  send(
    (db) => live?.respondFriendRequest(db, id, true) ?? Promise.resolve(),
    () => set({ incoming: before.incoming, friends: before.friends })
  );
  return first;
}

/** Decline leaves the list at once, tells nobody, and can be undone for about 10 seconds (GYM-159, GYM-204). */
export function declineRequest(id: string) {
  const at = current.incoming.indexOf(id);
  if (at < 0) return;
  const before = friendLists();
  set({ incoming: without(current.incoming, id) });
  const putBack = () => {
    if (current.incoming.includes(id) || current.friends.includes(id)) return;
    const incoming = [...current.incoming];
    incoming.splice(Math.min(at, incoming.length), 0, id);
    set({ incoming });
  };
  say('Request declined.', () => {
    if (current.incoming.includes(id) || current.friends.includes(id)) return;
    putBack();
    say(`Request from ${nameOf(id)} is back.`);
    send(
      async (db) => {
        if (live && !(await live.undoDecline(db, id))) {
          set({ incoming: without(current.incoming, id) });
          say('Too late to undo. They can send a new request.');
        }
      },
      () => set({ incoming: without(current.incoming, id) })
    );
  });
  send((db) => live?.respondFriendRequest(db, id, false) ?? Promise.resolve(), () => set({ incoming: before.incoming }));
}

export function removeFriend(id: string) {
  if (!current.friends.includes(id)) return;
  const before = friendLists();
  set({ friends: without(current.friends, id) });
  say(`Removed ${nameOf(id)}. They no longer see anything you share.`);
  send((db) => live?.removeFriend(db, id) ?? Promise.resolve(), () => set({ friends: before.friends }));
}

export function blockPerson(id: string) {
  if (current.blocked.includes(id)) return;
  const before = friendLists();
  const posts = current.posts;
  set({
    friends: without(current.friends, id),
    incoming: without(current.incoming, id),
    sent: without(current.sent, id),
    blocked: [...current.blocked, id],
    // A blocked person disappears everywhere at once: their posts and search results too.
    posts: serverMode() ? current.posts.filter((post) => post.author !== id) : current.posts,
    found: current.found ? { ...current.found, ids: without(current.found.ids, id) } : null,
  });
  say(`Blocked ${nameOf(id)}. They can no longer see you or find you.`);
  send((db) => live?.blockUser(db, id) ?? Promise.resolve(), () => set({ ...before, posts }));
}

/** Unblock (switch on): they can find you and send a request again. Friendship does not come back by itself. */
export function unblockPerson(id: string) {
  if (!current.blocked.includes(id)) return;
  set({ blocked: without(current.blocked, id) });
  say(`Unblocked ${nameOf(id)}.`);
  send((db) => live?.unblockUser(db, id) ?? Promise.resolve(), () => set({ blocked: [...current.blocked, id] }));
}

/** Using a friend's invite code (GYM-20.6, switch on): sends them a friend request. */
export async function redeemInvite(code: string): Promise<boolean> {
  const link = connection();
  if (!link || !live) return false;
  try {
    const answer = await live.redeemInviteCode(link.db, code);
    say(answer === 'friends' ? 'You are now friends.' : 'Request sent. You are friends once they accept.');
    void refreshSocial();
    return true;
  } catch (error) {
    say(wordsFor(error));
    return false;
  }
}

export type SearchResult = { person: Person; isMe: false } | { isMe: true; text: string };

/**
 * Friend search (GYM-158): part of a profile name, the exact name and number, part of the private
 * name, or the exact email. People who turned off being found, and blocked people, never show.
 */
export function searchPeople(text: string, myProfileName: string, state: SocialState): SearchResult[] {
  const q = text.trim().toLowerCase();
  if (q.length < 2) return [];
  const mine = myProfileName.toLowerCase();
  if (q === mine) return [{ isMe: true, text: 'That is you.' }];
  // Your own name without the number also says so; others with the same name still show under it.
  const me: SearchResult[] = q === mine.split('#')[0] ? [{ isMe: true, text: 'That is you.' }] : [];
  if (serverMode()) {
    // The server's answer for this text (requestSearch asks for it); blocked people never show.
    const ids = state.found && state.found.query.toLowerCase() === q ? state.found.ids : [];
    return me.concat(
      ids
        .filter((id) => !state.blocked.includes(id) && state.cards[id])
        .map((id) => ({ person: cardPerson(state.cards[id]), isMe: false as const }))
    );
  }
  return me.concat(people
    .filter((person) => person.findable && !state.blocked.includes(person.id))
    .filter((person) => {
      const profile = person.profileName.toLowerCase();
      const namePart = profile.split('#')[0];
      return profile === q || namePart.includes(q) || person.realName.toLowerCase().includes(q) || person.email.toLowerCase() === q;
    })
    .map((person) => ({ person, isMe: false as const })));
}

const noSharing: Sharing = { workouts: false, stats: false, bodyWeight: false, photos: false, leaderboards: false };

/** A server card in the Person shape the screens use. Private names and email never reach the app. */
function cardPerson(card: Card): Person {
  return { id: card.id, profileName: card.profileName, realName: '', email: '', findable: true, sharing: noSharing, shown: {} };
}

let searchTimer: ReturnType<typeof setTimeout> | undefined;

/**
 * Switch on: asks the server for people matching the search box, a moment after typing stops.
 * Does nothing with the switch off (searchPeople searches the stand-in people straight away).
 */
export function requestSearch(text: string) {
  if (searchTimer) clearTimeout(searchTimer);
  const q = text.trim();
  if (q.length < 2 || !connection()) return;
  searchTimer = setTimeout(() => {
    const link = connection();
    if (!link || !live) return;
    live
      .findPeople(link.db, q)
      .then((cards) => {
        const mineOut = cards.filter((card) => card.id !== link.me);
        const byId = Object.fromEntries(mineOut.map((card) => [card.id, card]));
        set({ cards: { ...current.cards, ...byId }, found: { query: q, ids: mineOut.map((card) => card.id) } });
      })
      .catch((error: unknown) => say(wordsFor(error)));
  }, 300);
}

// ---- A friend's profile page ----

/** Switch on: loads what a friend turned on, for their profile page. */
export function loadFriendPage(id: string) {
  const link = connection();
  if (!link || !live) return;
  live
    .loadFriendPage(link.db, id)
    .then((page) => set({ pages: { ...current.pages, [id]: page } }))
    .catch((error: unknown) => say(wordsFor(error)));
}

/** What the profile page shows: the stand-in person, or the server's page once loaded (undefined: not available). */
export function friendPage(id: string, state: SocialState): { name: string; page: FriendPage } | undefined {
  if (serverMode()) {
    const page = state.pages[id];
    const card = state.cards[id];
    return page && card ? { name: card.profileName, page } : undefined;
  }
  const person = personById(id);
  return person ? { name: person.profileName, page: { sharing: person.sharing, shown: person.shown } } : undefined;
}

// ---- Activity ----

export function toggleKudos(postId: string) {
  const had = current.kudos.includes(postId);
  set({ kudos: had ? without(current.kudos, postId) : [...current.kudos, postId] });
  say(had ? 'Kudos taken back.' : 'Kudos given.');
  const post = current.posts.find((item) => item.id === postId);
  if (!post) return;
  send(
    (db, me) => live?.setKudos(db, me, post, !had) ?? Promise.resolve(),
    () => set({ kudos: had ? [...current.kudos, postId] : without(current.kudos, postId) })
  );
}

/** Takes the state as an argument so a memoizing compiler sees the change (never read `current` in render). */
export function kudosCount(post: Post, state: SocialState): number {
  return post.kudos + (state.kudos.includes(post.id) ? 1 : 0);
}

export function saveCopy(postId: string) {
  if (current.saved.includes(postId)) return;
  set({ saved: [...current.saved, postId] });
  // The copy is listed in Saved workouts on Pick exercises (joining pass), with the friend's sets and reps.
  const post = current.posts.find((item) => item.id === postId);
  if (post?.kind === 'shared') {
    const exercises = post.exercises
      .map((item) => ({ found: exerciseByName(item.name), item }))
      .filter((entry): entry is { found: NonNullable<typeof entry.found>; item: typeof entry.item } => Boolean(entry.found));
    addSaved({
      name: post.title,
      groups: Array.from(new Set(exercises.map((entry) => entry.found.group))),
      units: 'lb',
      exercises: exercises.map(({ found, item }) => ({
        id: found.id,
        sets: Array.from({ length: Math.max(1, Math.round(item.sets)) }, () => ({
          weight: post.withWeights && item.weight ? Number.parseFloat(item.weight) || 0 : 0,
          reps: item.reps,
          done: false,
        })),
      })),
    });
  }
  say('Saved to your workouts. Find the copy in Saved workouts on Pick exercises.');
}

/** Remove on the person's own posted comparison: no question first, photos stay private (GYM-205). */
export function removePost(postId: string) {
  const post = current.posts.find((item) => item.id === postId);
  const posts = current.posts;
  set({ posts: current.posts.filter((item) => item.id !== postId) });
  say('Post removed');
  if (post) send((db) => live?.removePost(db, post) ?? Promise.resolve(), () => set({ posts }));
}

/**
 * Post a photo comparison to friends (switch on; Pro with photo permission, GYM-171). For Progress photos
 * (stream s9) to call. A new post for a pose replaces the old one. True when posted.
 */
export async function postPhotoComparison(lastPhotoId: string, todayPhotoId: string): Promise<boolean> {
  const link = connection();
  if (!link || !live) return false;
  try {
    await live.postPhotoComparison(link.db, lastPhotoId, todayPhotoId);
    say('Posted to friends.');
    void refreshSocial();
    return true;
  } catch (error) {
    say(wordsFor(error));
    return false;
  }
}

/**
 * The posts this person may see: their own and their friends' (GYM-20). Posting a photo comparison
 * is Pro only (GYM-171), so a Free person has no posted comparison of their own to see or remove.
 */
export function visiblePosts(state: SocialState, plan: 'free' | 'pro'): Post[] {
  return state.posts.filter((post) =>
    post.author === 'me' ? plan === 'pro' || post.kind !== 'photos' : state.friends.includes(post.author)
  );
}

// ---- Finding friends (GYM-20, GYM-157, GYM-162, GYM-163) ----

const standInMatches: Record<ConsentKind, string[]> = {
  contacts: contactMatches,
  facebook: facebookMatches,
  google: googleMatches,
};

/**
 * Who a way of finding friends turned up. Switch on: nobody yet, because contact, Facebook and Google matching
 * are not connected to the server (match_contacts waits for the phone build), and stand-in people are not real.
 */
function matchesFor(kind: ConsentKind): string[] {
  return serverMode() ? [] : standInMatches[kind];
}

/**
 * The allow button of a consent screen. Stand-in: no contacts, Facebook or Google are read and
 * nothing is sent. The phone build reads contacts, scrambles them on the phone and sends only
 * the scrambled values (GYM-20.3, GYM-20.4); the Facebook and Google links come with GYM-157 and GYM-162.
 */
export function allowFinder(kind: ConsentKind) {
  // Switch on: matching is not connected to the server yet, so it finds nobody (see matchesFor).
  const outcome: FinderState = serverMode() && outcomes[kind] === 'matched' ? 'none' : outcomes[kind];
  // The phone's own prompt was refused: the Profile Contacts switch stays off.
  if (kind === 'contacts' && outcome !== 'refused') {
    // The Profile Contacts switch turns on only after Allow contacts here (GYM-164).
    setProfile({ contacts: true });
    contactsAllowedHooks.forEach((hook) => hook());
  }
  set({ finders: { ...current.finders, [kind]: outcome } });
  if (outcome === 'matched') {
    const found = matchesFor(kind).filter(
      (id) => personById(id)?.findable && !current.friends.includes(id) && !current.blocked.includes(id)
    ).length;
    say(found === 1 ? 'Found 1 person you may know.' : `Found ${found} people you may know.`);
  } else if (outcome === 'refused') {
    say('Contacts were not used. Nothing was sent.');
  } else {
    say(kind === 'facebook' ? 'None of your Facebook friends use Lift On Record yet.' : kind === 'google' ? 'None of your Google contacts use Lift On Record yet.' : 'None of your contacts use Lift On Record yet.');
  }
}

/**
 * Extra listeners for a successful Allow contacts (GYM-164). Profile's Contacts switch is set directly in allowFinder.
 */
const contactsAllowedHooks = new Set<() => void>();
export function onContactsAllowed(hook: () => void) {
  contactsAllowedHooks.add(hook);
  return () => {
    contactsAllowedHooks.delete(hook);
  };
}

/** Not now: nothing is touched and the screen is not brought up by itself again this session. */
export function declineFinder(kind: ConsentKind) {
  if (current.finders[kind] === 'matched') return;
  set({ finders: { ...current.finders, [kind]: 'declined' } });
}

/** "Delete my contact matches" for the Profile Contacts card (GYM-164). Friends stay friends. */
export function deleteContactMatches() {
  set({ finders: { ...current.finders, contacts: 'unasked' }, invited: [] });
}

/** People you may know: matches who use the app and are not friends yet, then contacts to invite. */
export function suggestions(state: SocialState): Suggestion[] {
  const list: Suggestion[] = [];
  const seen = new Set<string>();
  for (const kind of ['contacts', 'facebook', 'google'] as const) {
    if (state.finders[kind] !== 'matched') continue;
    for (const id of matchesFor(kind)) {
      const person = personById(id);
      if (!person || !person.findable || seen.has(id)) continue;
      if (state.friends.includes(id) || state.blocked.includes(id)) continue;
      seen.add(id);
      list.push({ key: id, personId: id, from: kind });
    }
  }
  if (state.finders.contacts === 'matched' && !serverMode()) {
    for (const name of contactsNotOnApp) list.push({ key: `contact:${name}`, contactName: name, from: 'contacts' });
  }
  return list;
}

export function markInvited(key: string) {
  if (!current.invited.includes(key)) set({ invited: [...current.invited, key] });
}

/** Make a new code (GYM-160): the old code and link stop working. */
export function newInviteCode() {
  const link = connection();
  if (link && live) {
    live
      .newInviteCode(link.db)
      .then((code) => {
        set({ inviteCode: code });
        say('New code made. The old code no longer works.');
      })
      .catch((error: unknown) => say(wordsFor(error)));
    return;
  }
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 8; i += 1) {
    code += letters[Math.floor(Math.random() * letters.length)];
    if (i === 3) code += '-';
  }
  set({ inviteCode: code });
  say('New code made. The old code no longer works.');
}
