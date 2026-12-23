/**
 * The last 10 sessions on the Exercise page's Your stats card (GYM-913): the newest sessions of the exercise on
 * screen, whatever the time range, each with its day, sets and top set, and the curve over them: the top set's
 * weight, or its reps for a bodyweight exercise. Two workouts on one day are two sessions, so both show.
 * Pure functions with no app imports, so node runs last-sessions.test.ts.
 */

import { addDays, shortDay, weekdayName } from '../home/calendar';

import { numberText, topSet, type Session } from './your-stats';

/** How many sessions the card lists. */
export const lastCount = 10;

export type SessionRow = {
  key: string;
  /** "Today", "Yesterday", "Wed, Dec 9", "Mon, Dec 29, 2025". */
  label: string;
  /** "Dec 9" under the curve's dot ("Today" for today). */
  short: string;
  inProgress: boolean;
  /** "3 sets · top 155 lb × 8", "3 sets · top 15 reps". */
  line: string;
  /** What the curve shows for this session: the top weight, or the top reps for bodyweight. */
  value: number;
};

export type LastSessions = {
  /** Newest first, as listed. */
  rows: SessionRow[];
  /** Oldest first, as the curve runs left to right. */
  curve: SessionRow[];
  /** Every listed session was bodyweight: the curve shows reps. */
  bodyweight: boolean;
};

/** The day of a session, in words. */
export function sessionLabel(daysAgo: number, today: string, inProgress = false): string {
  if (inProgress) return 'Today, in progress';
  if (daysAgo <= 0) return 'Today';
  if (daysAgo === 1) return 'Yesterday';
  const key = addDays(today, -daysAgo);
  const year = key.slice(0, 4) === today.slice(0, 4) ? '' : `, ${key.slice(0, 4)}`;
  return `${weekdayName(key)}, ${shortDay(key)}${year}`;
}

/** The short day under a dot on the curve: "Today", or "Dec 9". */
export function shortLabel(daysAgo: number, today: string): string {
  return daysAgo <= 0 ? 'Today' : shortDay(addDays(today, -daysAgo));
}

/**
 * The newest `count` sessions (sessions run oldest first, as sessionsFor gives them; the workout in progress last).
 * A session with no checked sets is left out.
 */
export function lastSessions(sessions: readonly Session[], units: 'lb' | 'kg', today: string, count: number = lastCount): LastSessions {
  const done = sessions.filter((session) => session.sets.length > 0 && session.daysAgo >= 0);
  const newest = done.slice(-count).reverse();
  const bodyweight = newest.length > 0 && newest.every((session) => topSet(session.sets)!.weight === 0);
  const rows = newest.map((session): SessionRow => {
    const top = topSet(session.sets)!;
    const sets = `${session.sets.length} ${session.sets.length === 1 ? 'set' : 'sets'}`;
    const best = top.weight > 0 ? `top ${numberText(top.weight)} ${units} × ${numberText(top.reps)}` : `top ${numberText(top.reps)} ${top.reps === 1 ? 'rep' : 'reps'}, bodyweight`;
    return {
      key: session.key,
      label: sessionLabel(session.daysAgo, today, session.inProgress),
      short: shortLabel(session.daysAgo, today),
      inProgress: session.inProgress,
      line: `${sets} · ${best}`,
      value: bodyweight ? top.reps : top.weight,
    };
  });
  return { rows, curve: [...rows].reverse(), bodyweight };
}

/** The curve's one line for screen readers: "Top weight, last 3 sessions: Dec 1 135 lb; Dec 5 145 lb; Today 155 lb". */
export function curveSummary(last: LastSessions, units: 'lb' | 'kg'): string {
  if (last.curve.length === 0) return 'No sessions yet';
  const what = last.bodyweight ? 'Reps in the top set' : 'Top weight';
  const n = last.curve.length;
  const points = last.curve.map((row) => `${row.short} ${numberText(row.value)}${last.bodyweight ? ' reps' : ` ${units}`}`);
  return `${what}, last ${n === 1 ? 'session' : `${n} sessions`}: ${points.join('; ')}`;
}

