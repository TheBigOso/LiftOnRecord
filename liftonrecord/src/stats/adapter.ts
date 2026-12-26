/**
 * Stats from the server, as plain functions with the client passed in (server wave 2, stream s8; GYM-10, GYM-33,
 * GYM-65, GYM-138, GYM-202). ./server.ts wires them to the real Supabase client; adapter.test.ts drives them with a
 * fake one. No imports with code, so this file adds nothing to a bundle by itself and runs under node.
 *
 * Calls (supabase/migrations/2040_training_functions.sql), every weight converted by the server into `unit`:
 * - stats_total(p_days, p_unit, p_today): one row per workout in the range -> the Total workout tiles.
 * - stats_total_exercises(p_days, p_unit, p_today): one row per exercise -> the "Weight moved, by exercise" bars.
 * - stats_exercise(p_exercise_id, p_days, p_unit, p_today): one row per session -> one exercise's tiles and bars.
 * - stats_exercise_periods(p_exercise_id, p_period, p_unit): week, month, quarter or year rows (GYM-33.1).
 * - weight_moved_by_range(p_unit, p_today): the eleven slider ranges and all time (GYM-33.5, GYM-65).
 * - body_weight_logs: the person's newest weigh-in, for best lift divided by body weight.
 */

export type Units = 'lb' | 'kg';

type Answer = { data: unknown; error: { message?: string; code?: string } | null; status?: number };

/** The parts of the Supabase client used here. */
export type StatsClient = {
  rpc(fn: string, args?: Record<string, unknown>): PromiseLike<Answer>;
  from(table: string): {
    select(columns: string): {
      eq(column: string, value: string): {
        order(column: string, options: { ascending: boolean }): { limit(n: number): PromiseLike<Answer> };
      };
    };
  };
};

/** Same shapes as TotalStats and ExerciseStats in ./data.ts, so the screen shows either. */
export type LiveTotal = {
  moved: number;
  workouts: number;
  sets: number;
  minutes: number;
  bars: { id: string; name: string; moved: number; reps: number }[];
  bestLift: number;
};

export type LiveExercise = {
  top: number;
  change: number | null;
  sessions: number;
  oneRepMax: number;
  moved: number;
  /** `day` is YYYY-MM-DD. */
  bars: { key: string; day: string; label: string; top: number; reps: number }[];
};

export type Period = 'week' | 'month' | 'quarter' | 'year';
export type PeriodRow = { start: string; top: number; sessions: number; sets: number; moved: number; change: number | null };
export type RangeRow = { key: string; days: number | null; workouts: number; sets: number; moved: number };

export class StatsCallError extends Error {
  constructor(
    readonly reason: 'offline' | 'refused',
    message: string
  ) {
    super(message);
    this.name = 'StatsCallError';
  }
}

const num = (value: unknown) => {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
};
const numOrNull = (value: unknown) => (value === null || value === undefined ? null : num(value));

async function call(client: StatsClient, fn: string, args: Record<string, unknown>): Promise<Record<string, unknown>[]> {
  let answer: Answer;
  try {
    answer = await client.rpc(fn, args);
  } catch (error) {
    throw new StatsCallError('offline', String(error));
  }
  if (answer.error) {
    const status = answer.status ?? 0;
    const offline = status === 0 || status >= 500 || status === 408 || status === 429;
    throw new StatsCallError(offline ? 'offline' : 'refused', answer.error.message ?? fn);
  }
  return Array.isArray(answer.data) ? (answer.data as Record<string, unknown>[]) : [];
}

/** A local day as YYYY-MM-DD (p_today: the day the range counts back from). */
export function dayKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/**
 * Total workout over a range (GYM-65.2): tiles from stats_total, bars from stats_total_exercises. Minutes count
 * only workouts with a start and finish time (the server leaves the others empty).
 */
export async function totalStats(
  client: StatsClient,
  query: { days: number; unit: Units; today: string },
  nameOf: (exerciseId: string) => string
): Promise<LiveTotal> {
  const args = { p_days: query.days, p_unit: query.unit, p_today: query.today };
  const [workouts, exercises] = await Promise.all([call(client, 'stats_total', args), call(client, 'stats_total_exercises', args)]);
  return {
    moved: workouts.reduce((sum, row) => sum + num(row.moved), 0),
    workouts: workouts.length,
    sets: workouts.reduce((sum, row) => sum + num(row.sets), 0),
    minutes: Math.round(workouts.reduce((sum, row) => sum + num(row.minutes), 0)),
    bestLift: workouts.reduce((best, row) => Math.max(best, num(row.best_lift)), 0),
    bars: exercises.map((row) => ({ id: String(row.exercise_id), name: nameOf(String(row.exercise_id)), moved: num(row.moved), reps: num(row.reps) })),
  };
}

/**
 * One exercise over a range (GYM-65, GYM-10): one bar per session, oldest first, with its top weight and the reps
 * of that set. Change is the newest session's top weight minus the oldest's (null with one session).
 */
export async function exerciseStats(
  client: StatsClient,
  query: { exerciseId: string; days: number; unit: Units; today: string },
  labelOf: (day: string) => string
): Promise<LiveExercise> {
  const rows = await call(client, 'stats_exercise', { p_exercise_id: query.exerciseId, p_days: query.days, p_unit: query.unit, p_today: query.today });
  const bars = rows.map((row) => ({ key: String(row.session_id), day: String(row.day).slice(0, 10), label: labelOf(String(row.day).slice(0, 10)), top: num(row.top_weight), reps: num(row.top_reps) }));
  return {
    top: bars.reduce((best, bar) => Math.max(best, bar.top), 0),
    change: bars.length > 1 ? bars[bars.length - 1].top - bars[0].top : null,
    sessions: rows.length,
    oneRepMax: rows.reduce((best, row) => Math.max(best, num(row.one_rep_max)), 0),
    moved: rows.reduce((sum, row) => sum + num(row.moved), 0),
    bars,
  };
}

/** One exercise by week, month, quarter or year (GYM-33.1), oldest first. */
export async function exercisePeriods(client: StatsClient, query: { exerciseId: string; period: Period; unit: Units }): Promise<PeriodRow[]> {
  const rows = await call(client, 'stats_exercise_periods', { p_exercise_id: query.exerciseId, p_period: query.period, p_unit: query.unit });
  return rows.map((row) => ({
    start: String(row.period_start).slice(0, 10),
    top: num(row.top_weight),
    sessions: num(row.sessions),
    sets: num(row.sets),
    moved: num(row.moved),
    change: numOrNull(row.change),
  }));
}

/** Weight moved for the eleven slider ranges and all time (GYM-33.5, GYM-65); days is null for all time. */
export async function weightMovedByRange(client: StatsClient, query: { unit: Units; today: string }): Promise<RangeRow[]> {
  const rows = await call(client, 'weight_moved_by_range', { p_unit: query.unit, p_today: query.today });
  return rows.map((row) => ({ key: String(row.range_key), days: numOrNull(row.days), workouts: num(row.workouts), sets: num(row.sets), moved: num(row.moved) }));
}

/**
 * The person's newest weigh-in (body_weight_logs, 9120), as typed with its unit. Only their own rows: a friend's
 * shared rows are readable too, so the query names the person. Null when they have none or it cannot be read.
 */
export async function latestBodyWeight(client: StatsClient, userId: string): Promise<{ weight: number; unit: Units } | null> {
  try {
    const answer = await client.from('body_weight_logs').select('weight, unit, logged_at').eq('user_id', userId).order('logged_at', { ascending: false }).limit(1);
    if (answer.error || !Array.isArray(answer.data) || answer.data.length === 0) return null;
    const row = answer.data[0] as Record<string, unknown>;
    const weight = num(row.weight);
    if (weight <= 0) return null;
    return { weight, unit: row.unit === 'kg' ? 'kg' : 'lb' };
  } catch {
    return null;
  }
}
