/**
 * The AI coach's own state (screen 10, GYM-19, GYM-78, GYM-79, GYM-133, GYM-177, GYM-178, GYM-196).
 * Same pattern as src/state/today-workout.ts. Reset on reload, like the rest of the stand-in.
 * The server replaces it: the conversation and the proposal live in `coach_messages` (GYM-178),
 * and the accepted coach workout in the saved workouts table (GYM-177).
 *
 * The accepted coach workout (`saved`) is kept here for now. The integrator hands it to the coach row at the
 * top of Saved workouts in Pick exercises (stream 3 store); `useCoachWorkout` is the read side for that.
 *
 * On the web a test can set the starting state in the address:
 * ?about=Gorilla%20Row (opened from Ask the coach), ?critique=1 (opened from Ask AI for a critique),
 * ?offline=1 (no connection), ?limit=1 (daily message limit reached), ?mic=denied (microphone refused).
 *
 * Server builds (server wave 2): with the switch on, the conversation, the messages left today and the proposed
 * next workout come from the server through ./server.ts (loadLiveCoach in ./actions.ts), the stand-in saved
 * conversation is not shown, and the ?offline and ?limit test overrides are ignored (the server owns those facts).
 */

import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

import type { PlannedSet } from '@/state/today-workout';

import { proposalVersions, savedConversation, type CannedReply, type CoachExercise } from './stand-in';

export type CoachMessage = {
  id: number;
  from: 'me' | 'coach';
  text: string;
  suggestions?: CoachExercise[];
  /** Adds the not medical advice line. */
  advice: boolean;
  /** Ids this answer's Add to today's workout added, so Undo can take exactly those out. */
  added?: string[];
  /** Update today's sets: each exercise's sets before this answer changed them, so Undo can put them back. */
  updatedFrom?: Record<string, PlannedSet[]>;
  /** A sent video and its form check (GYM-47). */
  video?: { title: string; seconds: number; deleted: boolean };
  formCheck?: boolean;
  /** Server builds, coach replies: the model and the cost of this answer (the cost line shows to developers only). */
  cost?: { model: string; cents: number };
};

export type CoachState = {
  messages: CoachMessage[];
  /** What is in the message box. Kept when the person leaves the page or has no connection. */
  draft: string;
  /** The prefix put in the box by Ask the coach, so a message holding only it counts as empty (GYM-133). */
  filledPrefix: string;
  /** Asks the box to take the cursor, with the cursor at the end. Counts up on every request. */
  focusRequest: number;
  /** Which version of the proposed next workout shows on the card (GYM-178). */
  proposalVersion: number;
  /** The accepted coach workout: one at most, replaced by a new accept (GYM-177). */
  saved: { exercises: CoachExercise[]; acceptedAt: number } | null;
  /** Opened with Ask AI for a critique: shows the critique card. */
  critique: boolean;
  /** The next message sent is a change request for the next workout (after Change it). */
  changing: boolean;
  listening: boolean;
  micAsked: boolean;
  micDenied: boolean;
  /** Add a video: the limits notice, then consent before the first upload (GYM-47). */
  videoStep: 'none' | 'limits' | 'consent';
  videoConsent: boolean;
  offline: boolean;
  limitReached: boolean;
  /** A short message at the composer, such as "Message not sent: no connection." */
  notice: string;
  /** Server builds: messages left today, from the server (null: not known, or the stand-in). */
  messagesLeft: number | null;
  /** Server builds: a message is on its way to the coach. */
  sending: boolean;
  /** Server builds: the next workout the coach proposed last (null: none yet). */
  liveProposal: CoachExercise[] | null;
  /** Server builds: the user id whose saved conversation is loaded (null: not loaded yet). */
  liveLoadedFor: string | null;
};

// Server builds only. The flag is read here as written, not through serverBuild from @/server/gate: the build
// inlines process.env.EXPO_PUBLIC_USE_SERVER in this file, so with the switch off the condition is a constant and
// the minifier drops the require (a serverBuild imported from another module is not folded, so the adapter and
// supabase-js stayed in the switch-off bundle; check-sync.py step 4 caught it).
const live: typeof import('./server') | null = process.env.EXPO_PUBLIC_USE_SERVER === '1'
  ? // eslint-disable-next-line @typescript-eslint/no-require-imports
    require('./server')
  : null;

/** The coach's server adapter when the switch is on and set up, otherwise null (the stand-in answers). */
export function liveCoach() {
  const server = live?.coachServer() ?? null;
  return server && server.isOn() ? server : null;
}

let nextId = 1;
function message(from: 'me' | 'coach', reply: CannedReply): CoachMessage {
  return { id: nextId++, from, text: reply.text, suggestions: reply.suggestions, advice: reply.advice };
}

function startingState(): CoachState {
  const onServer = liveCoach() !== null;
  const state: CoachState = {
    messages: onServer ? [] : savedConversation.map((item) => message(item.from, item.reply)),
    draft: '',
    filledPrefix: '',
    focusRequest: 0,
    proposalVersion: 0,
    saved: null,
    critique: false,
    changing: false,
    listening: false,
    micAsked: false,
    micDenied: false,
    videoStep: 'none',
    videoConsent: false,
    offline: false,
    limitReached: false,
    notice: '',
    messagesLeft: null,
    sending: false,
    liveProposal: null,
    liveLoadedFor: null,
  };
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const query = new URLSearchParams(window.location.search);
    const about = query.get('about');
    if (about) {
      state.filledPrefix = `About ${about}: `;
      state.draft = state.filledPrefix;
      state.focusRequest = 1;
    }
    if (query.get('critique') === '1') state.critique = true;
    if (query.get('offline') === '1' && !onServer) state.offline = true;
    if (query.get('limit') === '1' && !onServer) state.limitReached = true;
    if (query.get('mic') === 'denied') state.micDenied = true;
  }
  return state;
}

let current: CoachState = startingState();
const listeners = new Set<() => void>();

export function setCoach(change: Partial<CoachState>) {
  current = { ...current, ...change };
  listeners.forEach((listener) => listener());
}

/** Starts over from an empty coach, for example when another person signs in on this device. */
export function resetCoach(change: Partial<CoachState> = {}) {
  current = { ...startingState(), ...change };
  listeners.forEach((listener) => listener());
}

export function getCoach(): CoachState {
  return current;
}

export function newMessage(from: 'me' | 'coach', reply: CannedReply): CoachMessage {
  return message(from, reply);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useCoach(): CoachState {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => current
  );
}

/** The proposed next workout on the card. Server builds: the coach's last proposal, or none yet. */
export function proposal(state: CoachState = current): CoachExercise[] {
  if (liveCoach()) return state.liveProposal ?? [];
  return proposalVersions[state.proposalVersion % proposalVersions.length];
}

/**
 * The accepted coach workout, or null. For the coach row at the top of Saved workouts (GYM-177):
 * the integrator reads this (or moves `saved` into the stream 3 store) when the two are joined.
 */
export function useCoachWorkout() {
  return useCoach().saved;
}
