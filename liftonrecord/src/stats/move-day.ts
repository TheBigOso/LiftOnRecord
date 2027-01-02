/**
 * Moving a finished workout to another day (GYM-461, issue 1212). Plain functions with no app imports, so the node
 * unit test (move-day.test.ts) can run them. changeDay in ./actions.ts saves the result.
 */

type Timed = { finishedAt: number; startedAt?: number; timeEdited?: boolean };

/** Longer than this from start to finish means the workout was left open, so its length is not known. */
const longestMs = 8 * 60 * 60 * 1000;

/** Newest first, the order the finished workouts are kept in. */
export function newestFirst<T extends Timed>(workouts: T[]): T[] {
  return [...workouts].sort((a, b) => b.finishedAt - a.finishedAt);
}

/**
 * The same workout on `day` ("YYYY-MM-DD"), at the same time of day, never later than now. It keeps its length. One
 * left open for longer than 8 hours, and not given a time by hand, loses its start, so its length is worked out from its sets instead. `taken` are the
 * finish times of the other workouts: a finish time is also what tells two workouts apart.
 */
export function movedTo<T extends Timed>(workout: T, day: string, now: number, taken: number[] = []): T {
  const [year, month, date] = day.split('-').map(Number);
  const was = new Date(workout.finishedAt);
  const midnight = new Date(year, month - 1, date).getTime();
  let finishedAt = Math.min(now, new Date(year, month - 1, date, was.getHours(), was.getMinutes(), was.getSeconds(), was.getMilliseconds()).getTime());
  while (taken.includes(finishedAt)) finishedAt += finishedAt <= midnight + taken.length ? 1 : -1;
  const { startedAt, ...rest } = workout;
  const length = startedAt ? workout.finishedAt - startedAt : 0;
  return { ...rest, finishedAt, ...(length > 0 && (workout.timeEdited || length <= longestMs) ? { startedAt: finishedAt - length } : {}) } as T;
}
