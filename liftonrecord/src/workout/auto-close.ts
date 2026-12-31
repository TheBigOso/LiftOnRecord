/**
 * When a workout that was left open closes by itself (GYM-462, issue 1213). Ryan, 2026-12-31: "if I leave it open for
 * longer than 8 hours, then the app will close the workout", ending at "the last entry time", "plus 15 minutes".
 * Plain functions with no app imports, so the node unit test (auto-close.test.ts) can run them. closeForgotten in
 * ./store.ts does the closing and use-auto-close.ts says when to look.
 */

/** The 8 hours count from the last set checked off, so a long session is never cut off. */
export const closeAfterMs = 8 * 60 * 60 * 1000;
/** What is added to the last set for the end of the workout. */
export const afterLastSetMs = 15 * 60 * 1000;
/** With no time for any set: Stats' own guess of 2.5 minutes a checked set (src/stats/data.ts). */
const guessPerSetMs = 2.5 * 60 * 1000;

export type OpenWorkout = {
  /** When it was started, 0 when unknown. */
  startedAt: number;
  /** When a set was last checked off, 0 when unknown (a workout started before the app kept this). */
  lastEntryAt: number;
  /** Set when a finished workout was opened again: when that was, and when the workout had ended before. */
  reopened?: { at: number; end: number };
  checkedSets: number;
};

function endOfDay(time: number): number {
  const at = new Date(time);
  return new Date(at.getFullYear(), at.getMonth(), at.getDate() + 1).getTime() - 1;
}

/**
 * The moment the workout ended, when it has been left open for longer than 8 hours. Null while it stays open. The end
 * is always on the day of the last set, so the 15 minutes never move a late workout to the next day.
 */
export function forgottenEnd(workout: OpenWorkout, now: number): number | null {
  const { startedAt, reopened, checkedSets } = workout;
  if (!(startedAt > 0)) return null;
  // A time from before this workout belongs to an earlier one.
  const entry = workout.lastEntryAt >= startedAt ? workout.lastEntryAt : 0;
  const again = reopened && reopened.at >= startedAt ? reopened : undefined;
  if (now - Math.max(startedAt, entry, again?.at ?? 0) <= closeAfterMs) return null;
  if (again && entry <= again.at) return again.end;
  const from = entry || startedAt;
  return Math.min(from + (entry ? afterLastSetMs : checkedSets * guessPerSetMs), endOfDay(from));
}

/** The line Home shows after a workout closed by itself. `day` is written out, like "Wednesday, Dec 30". */
export function closedMessage(saved: number, day: string): string {
  const head = 'Your workout was left open, so it was closed for you.';
  if (saved === 0) return `${head} No sets were checked off, so nothing was saved.`;
  return `${head} ${saved === 1 ? '1 checked set is' : `${saved} checked sets are`} saved on ${day}.`;
}
