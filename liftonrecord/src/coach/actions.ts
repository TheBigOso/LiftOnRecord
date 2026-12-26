/**
 * What the buttons on screen 10 do (GYM-79, GYM-78, GYM-133, GYM-177, GYM-178, GYM-196).
 * Replies come from the stand-in (./stand-in.ts), or in a server build with the switch on from the coach
 * service through ./server.ts (sendLive and loadLiveCoach below).
 */

import { exerciseById, exerciseByName } from '@/pick/library';
import { currentUserId } from '@/server/auth';
import { setPicked } from '@/pick/picks';
import { dayKeyOf, setCoachWorkout } from '@/pick/saved/saved-store';
import { goTo, open } from '@/shell/navigate';
import { goProPath, screens } from '@/shell/routes';
import { getTodayWorkout, setsFor, setTodayWorkout, type PlannedSet, type TodayWorkout } from '@/state/today-workout';

import { formCheck, heardWords, proposalVersions, replyTo, type CoachExercise } from './stand-in';
import type { CoachReply, SuggestedPlan } from '@/server/contracts';

import type { CoachServer, HistoryMessage } from './server';
import { getCoach, liveCoach, newMessage, proposal, resetCoach, setCoach, type CoachMessage } from './store';

export const changePrefix = 'Change my next workout: ';

/** A message holding nothing, or only the filled "About ...: " or "Change my next workout: " text, is empty. */
export function isEmptyMessage(text: string, filledPrefix: string): boolean {
  const trimmed = text.trim().toLowerCase();
  if (trimmed === '') return true;
  return [filledPrefix, changePrefix].some((prefix) => prefix.trim() !== '' && trimmed === prefix.trim().toLowerCase());
}

/** The most one message can hold. */
export const maxMessageLength = 2000;

export const offlineNotice = 'No connection. Your message is kept. Send it when you are back online.';
export const limitNotice = 'You have used all of today\'s messages. The AI coach can answer again tomorrow.';

/**
 * Sends a message: it shows in the chat, the answer follows, and the box clears. Returns false when not sent.
 * `quick`: the text came from a quick question, so whatever is in the box stays there untouched.
 */
export function send(text: string, options: { quick?: boolean } = {}): boolean {
  const quick = options.quick ?? false;
  const state = getCoach();
  if (isEmptyMessage(text, state.filledPrefix)) {
    setCoach({ notice: 'Type a message first.' });
    return false;
  }
  if (state.offline) {
    // No connection: nothing is sent and the draft stays in the box (GYM-19).
    setCoach(quick ? { notice: offlineNotice } : { draft: text, notice: offlineNotice });
    return false;
  }
  if (state.limitReached) {
    setCoach(quick ? { notice: limitNotice } : { draft: text, notice: limitNotice });
    return false;
  }
  const isChange = (state.changing && !quick) || text.trim().toLowerCase().startsWith(changePrefix.trim().toLowerCase());
  const server = liveCoach();
  if (server) {
    if (state.sending) return false;
    void sendLive(server, text, quick, isChange);
    return true;
  }
  const mine = newMessage('me', { text: text.trim(), advice: false });
  if (isChange) {
    // Change it: the card at the top updates in place, and so does an accepted copy (GYM-178).
    const version = (state.proposalVersion + 1) % proposalVersions.length;
    const changed = proposalVersions[version];
    const answer = newMessage('coach', {
      text: state.saved
        ? 'Done. Your next workout at the top is updated, and so is the copy in Saved workouts.'
        : 'Done. Your next workout at the top is updated.',
      advice: true,
    });
    setCoach({
      messages: [...state.messages, mine, answer],
      proposalVersion: version,
      saved: state.saved ? { exercises: changed, acceptedAt: Date.now() } : null,
      ...(quick ? {} : { draft: '', filledPrefix: '', changing: false }),
      notice: '',
    });
    // An accepted copy in Saved workouts changes with it.
    if (state.saved) setCoachWorkout(coachRowFrom(changed));
    return true;
  }
  const answer = newMessage('coach', replyTo(text.trim()));
  setCoach({ messages: [...state.messages, mine, answer], ...(quick ? {} : { draft: '', filledPrefix: '' }), notice: '' });
  return true;
}

const lbPerKg = 2.2046226218;

/** The coach's suggested plan as cards: library names, weights in pounds like the stand-in. Unknown ids drop. */
export function exercisesFromPlan(plan: SuggestedPlan | null): CoachExercise[] {
  if (!plan) return [];
  return plan.exercises
    .map((item): CoachExercise | null => {
      const exercise = exerciseById(item.exercise_id);
      if (!exercise) return null;
      const weightLb = item.unit === 'kg' ? Math.round(item.weight * lbPerKg * 2) / 2 : item.weight;
      return { id: exercise.id, name: exercise.name, sets: item.sets, reps: item.reps, weightLb, reason: '' };
    })
    .filter((item): item is CoachExercise => item !== null);
}

/** "About Gorilla Row: ..." names the exercise; the server gets its library id. */
function aboutFor(text: string, filledPrefix: string) {
  const match = /^about (.+?):/i.exec(filledPrefix || text);
  if (!match) return undefined;
  const exercise = exerciseByName(match[1].trim());
  return exercise ? { exercise_id: exercise.id } : { workout_name: match[1].trim() };
}

/** The coach's reply as a chat message, with the cost line for developers. */
function replyMessage(reply: CoachReply, withCards: boolean): CoachMessage {
  const cards = withCards ? exercisesFromPlan(reply.suggested_plan) : [];
  const answer = newMessage('coach', { text: reply.reply, suggestions: cards.length ? cards : undefined, advice: true });
  answer.cost = { model: reply.model, cents: reply.cost_cents };
  return answer;
}

/**
 * Server builds: sends one message to the coach service. Your words show at once; the answer follows. On a
 * refusal your message comes back out of the chat, the box keeps what you typed and the line says why:
 * needs_pro opens Go Pro with ?from= the coach, daily_limit shows the limit, coach_busy and no connection keep
 * the draft (sending the same words again reuses the same client_id, so the server answers once).
 */
export async function sendLive(server: CoachServer, text: string, quick: boolean, isChange: boolean) {
  const state = getCoach();
  const mine = newMessage('me', { text: text.trim(), advice: false });
  setCoach({ messages: [...state.messages, mine], sending: true, notice: '' });
  const result = await server.send(text, { about: quick ? undefined : aboutFor(text, state.filledPrefix), critique: state.critique || undefined });
  const now = getCoach();
  if (!result.ok) {
    setCoach({
      messages: now.messages.filter((entry) => entry.id !== mine.id),
      sending: false,
      notice: result.line,
      ...(quick ? {} : { draft: now.draft.trim() === '' ? text : now.draft }),
      ...(result.limitReached ? { limitReached: true, messagesLeft: 0 } : {}),
    });
    if (result.openGoPro) goTo(goProPath(screens.coach.path), screens.coach.path);
    return;
  }
  const reply = result.reply;
  const plan = exercisesFromPlan(reply.suggested_plan);
  const change: Partial<typeof now> = {
    messages: [...now.messages, replyMessage(reply, !isChange)],
    sending: false,
    notice: '',
    messagesLeft: reply.messages_left,
    limitReached: reply.messages_left <= 0,
  };
  if (plan.length) {
    change.liveProposal = plan;
    // An accepted copy in Saved workouts changes with it (GYM-178).
    if (now.saved) {
      change.saved = { exercises: plan, acceptedAt: Date.now() };
      setCoachWorkout(coachRowFrom(plan));
    }
  }
  // The box clears only if it still holds what was sent (the person may have typed on meanwhile).
  if (!quick && now.draft === text) Object.assign(change, { draft: '', filledPrefix: '', changing: false });
  setCoach(change);
}

/** A saved line of the conversation as a chat message. */
function historyMessage(item: HistoryMessage): CoachMessage {
  const cards = item.from === 'coach' ? exercisesFromPlan(item.suggestedPlan) : [];
  const entry = newMessage(item.from, { text: item.text, suggestions: cards.length ? cards : undefined, advice: item.from === 'coach' });
  if (item.from === 'coach' && item.model && item.costCents !== null) entry.cost = { model: item.model, cents: item.costCents };
  return entry;
}

/**
 * Server builds: loads the saved conversation and the messages left today, once per signed-in person. When another
 * person signed in on this device since the last load, the first person's conversation is dropped before anything
 * is drawn.
 */
export async function loadLiveCoach() {
  const server = liveCoach();
  const me = currentUserId();
  if (!server || !me || getCoach().liveLoadedFor === me) return;
  if (getCoach().liveLoadedFor !== null) resetCoach({ liveLoadedFor: me });
  else setCoach({ liveLoadedFor: me });
  const [history, left] = await Promise.all([server.history(), server.messagesLeft()]);
  const state = getCoach();
  const lastPlan = [...history].reverse().find((item) => item.suggestedPlan)?.suggestedPlan ?? null;
  const proposalNow = exercisesFromPlan(lastPlan);
  setCoach({
    // Anything sent while loading stays after the saved lines.
    messages: [...history.map(historyMessage), ...state.messages],
    messagesLeft: left,
    limitReached: left !== null && left <= 0,
    liveProposal: state.liveProposal ?? (proposalNow.length ? proposalNow : null),
  });
}

/**
 * The accepted coach workout as the coach row at the top of Saved workouts (GYM-177), tagged
 * "From your AI coach" there. Null takes the row away. Weights are in pounds, like the proposal card.
 */
export function coachRowFrom(exercises: CoachExercise[] | null) {
  if (!exercises) return null;
  const groups = Array.from(new Set(exercises.map((item) => exerciseById(item.id)?.group).filter((g): g is string => Boolean(g))));
  return {
    id: 'coach',
    name: 'Your next workout',
    groups,
    savedOn: dayKeyOf(),
    units: 'lb' as const,
    exercises: exercises.map((item) => ({
      id: item.id,
      sets: Array.from({ length: Math.max(1, Math.round(item.sets)) }, () => ({ weight: item.weightLb, reps: item.reps, done: false })),
    })),
  };
}

/** Use this next time: one coach workout at most, so a new accept replaces the old one (GYM-177). */
export function acceptProposal() {
  const exercises = proposal();
  if (exercises.length === 0) return;
  setCoach({ saved: { exercises, acceptedAt: Date.now() } });
  setCoachWorkout(coachRowFrom(exercises));
}

/** Undo on the Saved for next time notice: the workout is no longer offered anywhere. */
export function undoAccept() {
  setCoach({ saved: null });
  setCoachWorkout(null);
}

/** Typing in the box. Once the "Change my next workout:" text is gone, the message is no longer a change. */
export function editDraft(text: string) {
  const state = getCoach();
  const stillChanging = state.changing && text.trim().toLowerCase().startsWith(changePrefix.trim().toLowerCase());
  setCoach({ draft: text, notice: '', changing: stillChanging });
}

/** Change it: fills the box and saves nothing (GYM-178). */
export function startChange() {
  const state = getCoach();
  setCoach({ draft: changePrefix, filledPrefix: '', changing: true, focusRequest: state.focusRequest + 1, notice: '' });
}

/** A weight in the person's unit: pounds as they are, kilograms rounded to a half. */
export function weightIn(weightLb: number, units: 'lb' | 'kg'): number {
  if (units === 'lb') return weightLb;
  return Math.round(weightLb * 0.45359237 * 2) / 2;
}

export function numbersText(exercise: CoachExercise, units: 'lb' | 'kg'): string {
  const sets = `${exercise.sets} x ${exercise.reps}`;
  return exercise.weightLb > 0 ? `${sets} at ${weightIn(exercise.weightLb, units)} ${units}` : `${sets}, bodyweight`;
}

/**
 * Add to today's workout (GYM-196): the suggested exercises go at the end of today's picks with the coach's
 * sets, reps and starting weight. Ones already picked are left alone, so checked sets are never touched.
 */
export function addToToday(messageId: number, picked: string[]) {
  const state = getCoach();
  const item = state.messages.find((entry) => entry.id === messageId);
  if (!item?.suggestions || item.added) return;
  const fresh = item.suggestions.filter((exercise) => !picked.includes(exercise.id) && exerciseById(exercise.id));
  const workout = getTodayWorkout();
  const sets = { ...workout.sets };
  for (const exercise of fresh) {
    const weight = weightIn(exercise.weightLb, workout.units);
    sets[exercise.id] = Array.from({ length: exercise.sets }, (): PlannedSet => ({ weight, reps: exercise.reps, done: false }));
  }
  setTodayWorkout({ sets });
  setPicked([...picked, ...fresh.map((exercise) => exercise.id)]);
  setCoach({ messages: state.messages.map((entry) => (entry.id === messageId ? { ...entry, added: fresh.map((exercise) => exercise.id) } : entry)) });
}

/** True when today's sets for this exercise already match the coach's numbers. */
function sameNumbers(exercise: CoachExercise, workout: TodayWorkout): boolean {
  const weight = weightIn(exercise.weightLb, workout.units);
  const rows = setsFor(exercise.id, undefined, workout);
  return rows.length === exercise.sets && rows.every((row) => row.weight === weight && row.reps === exercise.reps);
}

/**
 * An answer that only suggests new numbers for exercises already in today's workout shows
 * Update today's sets in place of Add to today's workout (Ryan, December 2026).
 */
export function onlyNewNumbers(item: CoachMessage, picked: string[], workout: TodayWorkout): boolean {
  const suggestions = item.suggestions ?? [];
  if (suggestions.length === 0) return false;
  return suggestions.every((exercise) => picked.includes(exercise.id)) && suggestions.some((exercise) => !sameNumbers(exercise, workout));
}

/** Every suggested exercise is already picked today with the coach's numbers: nothing to add or update. */
export function alreadyAllPicked(item: CoachMessage, picked: string[], workout: TodayWorkout): boolean {
  const suggestions = item.suggestions ?? [];
  if (suggestions.length === 0) return false;
  return suggestions.every((exercise) => picked.includes(exercise.id) && sameNumbers(exercise, workout));
}

/**
 * Update today's sets: the coach's sets, reps and weight replace that exercise's sets in today's workout.
 * Checked sets stay as they are; the unchecked ones are replaced so the total matches the coach's sets.
 */
export function updateToday(messageId: number, picked: string[]) {
  const state = getCoach();
  const item = state.messages.find((entry) => entry.id === messageId);
  const workout = getTodayWorkout();
  if (!item?.suggestions || item.updatedFrom || !onlyNewNumbers(item, picked, workout)) return;
  const sets = { ...workout.sets };
  const updatedFrom: Record<string, PlannedSet[]> = {};
  for (const exercise of item.suggestions) {
    if (sameNumbers(exercise, workout)) continue;
    const before = setsFor(exercise.id, undefined, workout);
    updatedFrom[exercise.id] = before;
    const done = before.filter((row) => row.done);
    const weight = weightIn(exercise.weightLb, workout.units);
    const fresh = Array.from({ length: Math.max(0, exercise.sets - done.length) }, (): PlannedSet => ({ weight, reps: exercise.reps, done: false }));
    sets[exercise.id] = [...done, ...fresh];
  }
  setTodayWorkout({ sets });
  setCoach({ messages: state.messages.map((entry) => (entry.id === messageId ? { ...entry, updatedFrom } : entry)) });
}

/** Undo on Update today's sets: each exercise gets back the sets it had before. */
export function undoUpdate(messageId: number) {
  const state = getCoach();
  const item = state.messages.find((entry) => entry.id === messageId);
  if (!item?.updatedFrom) return;
  const workout = getTodayWorkout();
  setTodayWorkout({ sets: { ...workout.sets, ...item.updatedFrom } });
  setCoach({ messages: state.messages.map((entry) => (entry.id === messageId ? { ...entry, updatedFrom: undefined } : entry)) });
}

/** Undo: takes out only the exercises that answer added, with their sets. Earlier picks stay as they were. */
export function undoAdd(messageId: number, picked: string[]) {
  const state = getCoach();
  const item = state.messages.find((entry) => entry.id === messageId);
  if (!item?.added) return;
  const added = item.added;
  const workout = getTodayWorkout();
  const sets = { ...workout.sets };
  for (const id of added) delete sets[id];
  setTodayWorkout({ sets });
  setPicked(picked.filter((id) => !added.includes(id)));
  setCoach({ messages: state.messages.map((entry) => (entry.id === messageId ? { ...entry, added: undefined } : entry)) });
}

/**
 * Talk (GYM-79.3), STAND-IN: there is no speech service yet. The first tap stands in for the microphone
 * permission ask; tapping again stops listening and puts the stand-in words in the box to check before sending.
 */
export function toggleTalk() {
  const state = getCoach();
  if (state.micDenied) {
    setCoach({ notice: 'The microphone is off for Lift On Record. Turn it on in your device settings to use Talk.' });
    return;
  }
  if (state.listening) {
    const joined = state.draft.trim() === '' || state.draft === changePrefix || state.draft === state.filledPrefix ? state.draft + heardWords : `${state.draft} ${heardWords}`;
    // Never past the most one message can hold: the heard words are cut at the limit, and the box says so.
    const draft = joined.slice(0, maxMessageLength);
    setCoach({ listening: false, draft, focusRequest: state.focusRequest + 1, notice: '' });
    return;
  }
  setCoach({ listening: true, micAsked: true, notice: '' });
}

/** Add a video: the limits first, then consent before the first upload (GYM-47). */
export function startVideo() {
  setCoach({ videoStep: 'limits', notice: '' });
}

export function cancelVideo() {
  setCoach({ videoStep: 'none' });
}

/** After the limits: consent the first time, otherwise straight to the (stand-in) upload. */
export function continueVideo() {
  if (!getCoach().videoConsent) {
    setCoach({ videoStep: 'consent' });
    return;
  }
  sendVideo();
}

export function giveVideoConsent() {
  setCoach({ videoConsent: true });
  sendVideo();
}

/** STAND-IN for the picker and the upload: a 14 second front squat clip, then the form check reply. */
function sendVideo() {
  const state = getCoach();
  if (liveCoach()) {
    // Server builds: the form check service is not built yet, so no stand-in answer pretends to be one.
    setCoach({ videoStep: 'none', notice: 'Form checks from a video are not ready yet.' });
    return;
  }
  if (state.offline) {
    setCoach({ videoStep: 'none', notice: 'No connection. Add the video when you are back online.' });
    return;
  }
  if (state.limitReached) {
    // A video is a message too, so the daily limit applies (GYM-19).
    setCoach({ videoStep: 'none', notice: limitNotice });
    return;
  }
  const clip = newMessage('me', { text: formCheck.title, advice: false });
  clip.video = { title: formCheck.title, seconds: formCheck.seconds, deleted: false };
  const reply = newMessage('coach', { text: 'Form check of your front squat.', advice: true });
  reply.formCheck = true;
  setCoach({ messages: [...state.messages, clip, reply], videoStep: 'none' });
}

export function deleteVideo(messageId: number) {
  const state = getCoach();
  setCoach({
    messages: state.messages.map((entry) =>
      entry.id === messageId && entry.video ? { ...entry, video: { ...entry.video, deleted: true } } : entry
    ),
  });
}

/**
 * Gets the coach ready to be shown, without moving anywhere. Used by openCoach below, and by the
 * Exercise page during a workout, which shows the coach as a sheet over itself (GYM-251).
 * `about`: Ask the coach on the Workout screen (GYM-133) puts "About (exercise name): " in the box,
 * in front of any draft so nothing typed is lost.
 * `critique`: Ask AI for a critique on the Leaderboard (GYM-78) shows the critique card.
 */
export function prepareCoach(options: { about?: string; critique?: boolean } = {}) {
  const state = getCoach();
  const change: Partial<typeof state> = { critique: options.critique ?? false };
  if (options.about) {
    const prefix = `About ${options.about}: `;
    const rest = state.filledPrefix && state.draft.startsWith(state.filledPrefix) ? state.draft.slice(state.filledPrefix.length) : state.draft;
    change.filledPrefix = prefix;
    change.draft = (prefix + rest).slice(0, maxMessageLength);
    change.changing = false;
    change.focusRequest = state.focusRequest + 1;
  }
  setCoach(change);
}

/** Opens the AI coach from another screen (options as prepareCoach above). */
export function openCoach(options: { about?: string; critique?: boolean } = {}) {
  prepareCoach(options);
  open(screens.coach.path);
}
