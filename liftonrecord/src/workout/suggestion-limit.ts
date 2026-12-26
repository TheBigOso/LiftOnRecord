/**
 * GYM-16.2: the rules of the suggestion box ("Something wrong with this exercise?") on the Exercise page.
 * Pure functions with no imports, so the node unit test (suggestion-limit.test.ts) can run them as they are.
 *
 * - What's wrong is picked from five kinds. Each kind has the category key the server table uses
 *   (exercise_feedback.category, see src/sync/domain.ts SuggestionCategory and GYM-16.1).
 * - Details are required, up to 1,000 characters.
 * - One person can send each kind once per exercise per day (GYM-16). A repeat gets a friendly message
 *   instead of a second suggestion. The day is the person's own calendar day (dayNumber in profile/units.ts).
 */

export const suggestionKinds = [
  { label: 'Wrong name', category: 'wrong_name' },
  { label: 'Wrong movement', category: 'wrong_movement' },
  { label: 'Wrong muscles', category: 'wrong_muscles' },
  { label: 'Animation glitch', category: 'animation_glitch' },
  { label: 'Other', category: 'other' },
] as const;

export type SuggestionKind = (typeof suggestionKinds)[number]['label'];
export type SuggestionCategoryKey = (typeof suggestionKinds)[number]['category'];

export const detailsLimit = 1000;

/** What the limit needs to know about a suggestion already sent. */
export type SentSuggestion = { exerciseId?: string; kind?: string; day?: number };

export type SuggestionDraft = { exerciseId: string; kind: string; details: string; day: number };

export type SuggestionCheck = { ok: true; category: SuggestionCategoryKey; details: string } | { ok: false; message: string };

export function categoryFor(kind: string): SuggestionCategoryKey | null {
  return suggestionKinds.find((k) => k.label === kind)?.category ?? null;
}

/** True when this kind was already sent for this exercise on this day. */
export function sentToday(sent: readonly SentSuggestion[], exerciseId: string, kind: string, day: number): boolean {
  return sent.some((s) => s.exerciseId === exerciseId && s.kind === kind && s.day === day);
}

/** Checks a suggestion before it is saved: a kind is picked, details are written, and it is not a repeat today. */
export function checkSuggestion(sent: readonly SentSuggestion[], draft: SuggestionDraft): SuggestionCheck {
  const category = categoryFor(draft.kind);
  if (!category) return { ok: false, message: "Pick what's wrong first." };
  const details = draft.details.trim().slice(0, detailsLimit);
  if (!details) return { ok: false, message: 'Say what should change first.' };
  if (sentToday(sent, draft.exerciseId, draft.kind, draft.day)) {
    return {
      ok: false,
      message: `Thanks, you already sent a "${draft.kind}" suggestion for this exercise today. The app team has it. You can send another one tomorrow, or pick a different kind.`,
    };
  }
  return { ok: true, category, details };
}
