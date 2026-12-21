/**
 * GYM-16.2: Send on the suggestion box saves the suggestion in the person's profile store, where Profile shows it
 * under My suggestions with the status New. STAND-IN: no server exists yet, so it is kept on this device for this
 * session only and nobody is notified. With the server (GYM-16.1, GYM-16.4) the same row goes through the sync
 * outbox with sendSuggestion in src/sync/domain.ts (table exercise_feedback), which also keeps the one-per-day limit.
 */

import { getProfile, newId, setProfile, type Suggestion } from '@/profile/store';
import { dayNumber } from '@/profile/units';

import { checkSuggestion } from './suggestion-limit';

export type SuggestionInput = {
  exerciseId: string;
  exerciseName: string;
  kind: string;
  details: string;
  /** The marked moment of the animation in seconds, or null when none was marked. */
  momentSeconds: number | null;
};

/** Saves the suggestion unless a rule refuses it. Answers whether it was saved and the message to show. */
export function saveSuggestion(input: SuggestionInput, day = dayNumber()): { ok: boolean; message: string } {
  const profile = getProfile();
  const check = checkSuggestion(profile.suggestions, { exerciseId: input.exerciseId, kind: input.kind, details: input.details, day });
  if (!check.ok) return { ok: false, message: check.message };
  const suggestion: Suggestion = {
    id: newId('s'),
    exercise: input.exerciseName,
    text: check.details,
    status: 'New',
    reply: '',
    exerciseId: input.exerciseId,
    kind: input.kind,
    category: check.category,
    day,
    ...(input.momentSeconds === null ? {} : { momentSeconds: input.momentSeconds }),
  };
  setProfile({ suggestions: [suggestion, ...profile.suggestions] });
  return { ok: true, message: "Thanks, we'll review this. It shows in Profile under My suggestions." };
}
