/**
 * The numbers behind Your stats on the Exercise page (GYM-61, GYM-84.2, GYM-65.5): the user's own stats for the
 * exercise on screen, for one stop of the shared eleven-stop time slider, including the workout in progress.
 * - Bars, oldest first (Ryan, 2026-12-23, GYM-358): 1 day shows each set, 7 days shows the seven days with the empty
 *   ones blank, and a longer range shows one bar for every time the exercise was done, with its top set. The reps of a
 *   bar are the reps of the set whose weight it shows (GYM-84).
 * - The best set, the estimated one-rep max (Epley, the same as the Stats page) and the number of sessions.
 * - The comparison line: where today stands against the first session of the range.
 * - Not enough history: a new exercise asks to do it again (GYM-61). Its bars follow the range like any other's.
 * Pure functions with no app imports, so node runs your-stats.test.ts.
 */

export type LoggedSet = { weight: number; reps: number; done: boolean; minutes?: number };

/** A workout as the Stats page lists it (src/stats/data.ts allWorkouts): newest first, weights already in the person's unit. */
export type PastWorkout = { key: string; daysAgo: number; exercises: readonly { id: string; sets: readonly LoggedSet[] }[] };

/** One session of the exercise: its checked sets. */
export type Session = { key: string; daysAgo: number; inProgress: boolean; sets: { weight: number; reps: number }[] };

/** One bar. `blank`: a day of the 7 day range with nothing logged. */
export type StatsBar = { key: string; label: string; weight: number; reps: number; today: boolean; blank?: boolean };

export type RangeStats = {
  bars: StatsBar[];
  best: { weight: number; reps: number } | null;
  oneRepMax: number;
  sessions: number;
  /** Where today stands, in plain words; null when there is nothing to compare. */
  comparison: string | null;
  /** False for an exercise never done before the workout in progress. */
  enoughHistory: boolean;
  /** Every bar has no weight: the chart shows reps as the bars. */
  bodyweight: boolean;
};

/** The Exercise page opens on 7 days (Ryan, 2026-12-23, GYM-358): index 1 of the shared stops. */
export const openingStop = 1;

/** The top set: the heaviest, and of equal weights the one with more reps. */
export function topSet<T extends { weight: number; reps: number }>(sets: readonly T[]): T | null {
  return sets.reduce<T | null>((best, set) => (!best || set.weight > best.weight || (set.weight === best.weight && set.reps > best.reps) ? set : best), null);
}

/** Estimated one-rep max (Epley): weight times (1 + reps / 30), the same formula as the Stats page. */
export function epley(sets: readonly { weight: number; reps: number }[]): number {
  return sets.reduce((best, set) => Math.max(best, set.weight * (1 + set.reps / 30)), 0);
}

/** A number with at most one decimal: "1,234.5". */
export function numberText(value: number): string {
  return (Math.round(value * 10) / 10).toLocaleString('en-US', { maximumFractionDigits: 1 });
}

/**
 * The sessions of one exercise, oldest first: every listed workout with a checked set of it, then the workout in
 * progress (its checked rows) as today's newest session. With `timed`, for an exercise logged by time (GYM-471), only its
 * times count, and their minutes stand where the reps do.
 */
export function sessionsFor(workouts: readonly PastWorkout[], id: string, rows: readonly LoggedSet[], timed = false): Session[] {
  const logged = (sets: readonly LoggedSet[]) =>
    sets.filter((set) => set.done && (set.minutes !== undefined) === timed).map((set) => ({ weight: set.weight, reps: set.minutes ?? set.reps }));
  const sessions: Session[] = [];
  for (const workout of [...workouts].reverse()) {
    for (const exercise of workout.exercises) {
      if (exercise.id !== id) continue;
      const sets = logged(exercise.sets);
      if (sets.length > 0) sessions.push({ key: workout.key, daysAgo: workout.daysAgo, inProgress: false, sets });
    }
  }
  const now = logged(rows);
  if (now.length > 0) sessions.push({ key: 'in-progress', daysAgo: 0, inProgress: true, sets: now });
  return sessions;
}

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function dateFor(daysAgo: number, now: Date): Date {
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  date.setDate(date.getDate() - daysAgo);
  return date;
}

/** "Today", "Dec 10", or "Nov 6 '25" for another year. */
export function dayLabel(daysAgo: number, now: Date = new Date()): string {
  if (daysAgo === 0) return 'Today';
  const date = dateFor(daysAgo, now);
  const year = date.getFullYear();
  return `${months[date.getMonth()]} ${date.getDate()}${year === now.getFullYear() ? '' : ` '${String(year).slice(2)}`}`;
}

/** The bars for a range of `days`, oldest first. The 7 days always show, blank when nothing was logged (GYM-358). */
export function barsFor(sessions: readonly Session[], days: number, now: Date = new Date()): StatsBar[] {
  const inRange = sessions.filter((session) => session.daysAgo >= 0 && session.daysAgo < days && session.sets.length > 0);
  if (days <= 1) {
    return inRange
      .flatMap((session) => session.sets)
      .map((set, i) => ({ key: `set-${i + 1}`, label: `Set ${i + 1}`, weight: set.weight, reps: set.reps, today: true }));
  }
  if (days <= 7) {
    return Array.from({ length: days }, (_, i) => days - 1 - i).map((daysAgo) => {
      const best = topSet(inRange.filter((session) => session.daysAgo === daysAgo).flatMap((session) => session.sets));
      const day = { key: `d${daysAgo}`, label: dayLabel(daysAgo, now), today: daysAgo === 0 };
      return best ? { ...day, weight: best.weight, reps: best.reps } : { ...day, weight: 0, reps: 0, blank: true };
    });
  }
  return inRange.map((session) => {
    const best = topSet(session.sets)!;
    return { key: session.key, label: dayLabel(session.daysAgo, now), weight: best.weight, reps: best.reps, today: session.daysAgo === 0 };
  });
}

/**
 * "Today you are 10 lb above where this range started." Today's top set against the top set of the first
 * session in the range; on 1 day, against today's first set. Bodyweight compares reps.
 */
export function comparisonLine(sessions: readonly Session[], days: number, units: 'lb' | 'kg', timed = false): string | null {
  const inRange = sessions.filter((session) => session.daysAgo >= 0 && session.daysAgo < days && session.sets.length > 0);
  if (inRange.length === 0) return null;
  const todaySets = inRange.filter((session) => session.daysAgo === 0).flatMap((session) => session.sets);
  const today = topSet(todaySets);
  if (!today) return timed ? 'Log your time to see where today stands.' : 'Check off a set to see where today stands.';
  let first: { weight: number; reps: number };
  if (days <= 1) first = todaySets[0];
  else if (inRange[0].daysAgo > 0) first = topSet(inRange[0].sets)!;
  else return 'Today is your only session in this range.';
  const bodyweight = first.weight === 0 && today.weight === 0;
  const change = bodyweight ? today.reps - first.reps : today.weight - first.weight;
  if (Math.abs(change) < 0.05) return 'Today you are level with where this range started.';
  const size = Math.abs(change);
  const amount = timed ? `${numberText(size)} min` : bodyweight ? `${numberText(size)} ${size === 1 ? 'rep' : 'reps'}` : `${numberText(size)} ${units}`;
  return `Today you are ${amount} ${change > 0 ? 'above' : 'below'} where this range started.`;
}

/** Everything Your stats shows for one exercise and one range. */
export function rangeStats(sessions: readonly Session[], days: number, units: 'lb' | 'kg', now: Date = new Date(), timed = false): RangeStats {
  const enoughHistory = sessions.some((session) => !session.inProgress && session.sets.length > 0);
  const inRange = sessions.filter((session) => session.daysAgo >= 0 && session.daysAgo < days && session.sets.length > 0);
  const sets = inRange.flatMap((session) => session.sets);
  const bars = barsFor(sessions, days, now);
  return {
    bars,
    best: topSet(sets),
    oneRepMax: epley(sets),
    sessions: inRange.length,
    comparison: enoughHistory ? comparisonLine(sessions, days, units, timed) : null,
    enoughHistory,
    bodyweight: sets.length > 0 && bars.every((bar) => bar.weight === 0),
  };
}
