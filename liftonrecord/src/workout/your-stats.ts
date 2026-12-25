/**
 * The numbers behind Your stats on the Exercise page (GYM-61, GYM-84.2, GYM-65.5): the user's own stats for the
 * exercise on screen, for one stop of the shared eleven-stop time slider, including the workout in progress.
 * - Bars: the top set in each part of the range (each set on 1 day; days, weeks, months, quarters or years on
 *   longer ranges), oldest first. The reps of a bar are the reps of the set whose weight it shows (GYM-84).
 * - The best set, the estimated one-rep max (Epley, the same as the Stats page) and the number of sessions.
 * - The comparison line: where today stands against the first part of the range.
 * - Not enough history: a new exercise shows today's sets and asks to do it again (GYM-61).
 * Pure functions with no app imports, so node runs your-stats.test.ts.
 */

export type LoggedSet = { weight: number; reps: number; done: boolean };

/** A workout as the Stats page lists it (src/stats/data.ts allWorkouts): newest first, weights already in the person's unit. */
export type PastWorkout = { key: string; daysAgo: number; exercises: readonly { id: string; sets: readonly LoggedSet[] }[] };

/** One session of the exercise: its checked sets. */
export type Session = { key: string; daysAgo: number; inProgress: boolean; sets: { weight: number; reps: number }[] };

/** How a range is split into bars. */
export type Part = 'set' | 'day' | 'week' | 'month' | 'quarter' | 'year';

export type StatsBar = { key: string; label: string; weight: number; reps: number; today: boolean };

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

/** The Exercise page opens on 90 days (GYM-61): index 3 of the shared stops. */
export const openingStop = 3;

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
 * progress (its checked rows) as today's newest session.
 */
export function sessionsFor(workouts: readonly PastWorkout[], id: string, rows: readonly LoggedSet[]): Session[] {
  const sessions: Session[] = [];
  for (const workout of [...workouts].reverse()) {
    for (const exercise of workout.exercises) {
      if (exercise.id !== id) continue;
      const sets = exercise.sets.filter((set) => set.done).map((set) => ({ weight: set.weight, reps: set.reps }));
      if (sets.length > 0) sessions.push({ key: workout.key, daysAgo: workout.daysAgo, inProgress: false, sets });
    }
  }
  const now = rows.filter((row) => row.done).map((row) => ({ weight: row.weight, reps: row.reps }));
  if (now.length > 0) sessions.push({ key: 'in-progress', daysAgo: 0, inProgress: true, sets: now });
  return sessions;
}

/** 1 day: each set. 7 and 30 days: days. 90 and 180: weeks. 275 and 1 year: months. 2 and 3 years: quarters. 4 and 5: years. */
export function partFor(days: number): Part {
  if (days <= 1) return 'set';
  if (days <= 30) return 'day';
  if (days <= 180) return 'week';
  if (days <= 365) return 'month';
  if (days <= 1095) return 'quarter';
  return 'year';
}

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function dateFor(daysAgo: number, now: Date): Date {
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  date.setDate(date.getDate() - daysAgo);
  return date;
}

function shortDate(daysAgo: number, now: Date): string {
  const date = dateFor(daysAgo, now);
  return `${months[date.getMonth()]} ${date.getDate()}`;
}

/** The part of the range a day falls in: its key, its label under the bar, and whether it holds today. */
export function partOf(part: Exclude<Part, 'set'>, daysAgo: number, now: Date = new Date()): { key: string; label: string; today: boolean } {
  const date = dateFor(daysAgo, now);
  const year = date.getFullYear();
  const thisYear = now.getFullYear();
  const yearMark = year === thisYear ? '' : ` '${String(year).slice(2)}`;
  if (part === 'day') return { key: `d${daysAgo}`, label: daysAgo === 0 ? 'Today' : shortDate(daysAgo, now), today: daysAgo === 0 };
  if (part === 'week') {
    // Weeks counted back from today, so the newest week always ends today; labelled by the day the week starts.
    const week = Math.floor(daysAgo / 7);
    return { key: `w${week}`, label: week === 0 ? 'This week' : shortDate(week * 7 + 6, now), today: week === 0 };
  }
  if (part === 'month') {
    const month = date.getMonth();
    return { key: `m${year}-${month}`, label: `${months[month]}${yearMark}`, today: year === thisYear && month === now.getMonth() };
  }
  if (part === 'quarter') {
    const quarter = Math.floor(date.getMonth() / 3) + 1;
    return { key: `q${year}-${quarter}`, label: `Q${quarter}${yearMark}`, today: year === thisYear && quarter === Math.floor(now.getMonth() / 3) + 1 };
  }
  return { key: `y${year}`, label: String(year), today: year === thisYear };
}

/** The bars for a range of `days`: the top set of each part that has one, oldest first. */
export function barsFor(sessions: readonly Session[], days: number, now: Date = new Date()): StatsBar[] {
  const inRange = sessions.filter((session) => session.daysAgo >= 0 && session.daysAgo < days && session.sets.length > 0);
  const part = partFor(days);
  if (part === 'set') {
    let n = 0;
    return inRange.flatMap((session) =>
      session.sets.map((set) => {
        n += 1;
        return { key: `set-${n}`, label: `Set ${n}`, weight: set.weight, reps: set.reps, today: true };
      })
    );
  }
  const groups = new Map<string, { label: string; today: boolean; sets: { weight: number; reps: number }[] }>();
  for (const session of inRange) {
    const at = partOf(part, session.daysAgo, now);
    const group = groups.get(at.key) ?? { label: at.label, today: at.today, sets: [] };
    group.sets.push(...session.sets);
    groups.set(at.key, group);
  }
  return [...groups.entries()].map(([key, group]) => {
    const best = topSet(group.sets)!;
    return { key, label: group.label, weight: best.weight, reps: best.reps, today: group.today };
  });
}

/**
 * "Today you are 10 lb above where this range started." Today's top set against the top set of the first part of
 * the range. On 1 day the first part is today's first set; when the whole range is one part (this week, say), it is
 * the first session in the range. Bodyweight compares reps.
 */
export function comparisonLine(sessions: readonly Session[], days: number, units: 'lb' | 'kg', now: Date = new Date()): string | null {
  const inRange = sessions.filter((session) => session.daysAgo >= 0 && session.daysAgo < days && session.sets.length > 0);
  if (inRange.length === 0) return null;
  const todaySets = inRange.filter((session) => session.daysAgo === 0).flatMap((session) => session.sets);
  const today = topSet(todaySets);
  if (!today) return 'Check off a set to see where today stands.';
  const bars = barsFor(sessions, days, now);
  let first: { weight: number; reps: number };
  if (partFor(days) === 'set') first = todaySets[0];
  else if (!bars[0].today) first = bars[0];
  else if (inRange[0].daysAgo > 0) first = topSet(inRange[0].sets)!;
  else return 'Today is your only session in this range.';
  const bodyweight = first.weight === 0 && today.weight === 0;
  const change = bodyweight ? today.reps - first.reps : today.weight - first.weight;
  if (Math.abs(change) < 0.05) return 'Today you are level with where this range started.';
  const size = Math.abs(change);
  const amount = bodyweight ? `${numberText(size)} ${size === 1 ? 'rep' : 'reps'}` : `${numberText(size)} ${units}`;
  return `Today you are ${amount} ${change > 0 ? 'above' : 'below'} where this range started.`;
}

/** Everything Your stats shows for one exercise and one range. */
export function rangeStats(sessions: readonly Session[], days: number, units: 'lb' | 'kg', now: Date = new Date()): RangeStats {
  const enoughHistory = sessions.some((session) => !session.inProgress && session.sets.length > 0);
  const inRange = sessions.filter((session) => session.daysAgo >= 0 && session.daysAgo < days && session.sets.length > 0);
  const sets = inRange.flatMap((session) => session.sets);
  // A new exercise shows today's sets, whatever the range (GYM-61).
  const bars = enoughHistory ? barsFor(sessions, days, now) : barsFor(sessions, 1, now);
  return {
    bars,
    best: topSet(sets),
    oneRepMax: epley(sets),
    sessions: inRange.length,
    comparison: enoughHistory ? comparisonLine(sessions, days, units, now) : null,
    enoughHistory,
    bodyweight: bars.length > 0 && bars.every((bar) => bar.weight === 0),
  };
}
