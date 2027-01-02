/**
 * The time of each exercise (GYM-487, issue 1238) and between sets (GYM-484, issue 1235), counted from the clock. Plain
 * functions with no app imports, so the node unit test (times.test.ts) can run them.
 *
 * Every time is taken in whole seconds of the clock, so the workout's timer and these two change at the same moment, and
 * the time that was on the screen is the time that is saved.
 */

type Row = { done: boolean; doneAt?: number; betweenMs?: number };

/**
 * How long each exercise of the workout going on has had. `ms` holds what is counted so far, by exercise id, up to
 * `mark`: the last set checked off. The time since then belongs to the exercise that is open. `start` is the workout's
 * start, so a clock left from an earlier workout is never used.
 */
export type ExerciseClock = { start: number; mark: number; ms: Record<string, number> };

/** From one moment to a later one, in whole seconds of the clock. Never below zero. */
export function between(from: number, to: number): number {
  return Math.max(0, Math.floor(to / 1000) - Math.floor(from / 1000)) * 1000;
}

/**
 * The clock of the workout going on, or null when none is. A workout started before the app kept these times counts on
 * from its last set: the time before that is not known.
 */
export function clockOf(today: { startedAt: number; lastEntryAt: number; exerciseClock?: ExerciseClock }): ExerciseClock | null {
  const { startedAt, lastEntryAt, exerciseClock } = today;
  if (!(startedAt > 0)) return null;
  if (exerciseClock?.start === startedAt) return exerciseClock;
  return { start: startedAt, mark: Math.max(startedAt, lastEntryAt), ms: {} };
}

/** The time since the mark goes to this exercise, and the next one counts from `now`. */
export function charge(clock: ExerciseClock, id: string, now: number): ExerciseClock {
  return { ...clock, mark: Math.max(now, clock.mark), ms: { ...clock.ms, [id]: (clock.ms[id] ?? 0) + between(clock.mark, now) } };
}

/** An exercise changed to the right one takes its time along (GYM-463). */
export function moveTime(clock: ExerciseClock, from: string, to: string): ExerciseClock {
  const { [from]: time, ...ms } = clock.ms;
  return time === undefined ? clock : { ...clock, ms: { ...ms, [to]: (ms[to] ?? 0) + time } };
}

/** When a set of this exercise was last checked off, 0 when that is not known. */
export function lastDoneAt(rows: Row[]): number {
  return rows.reduce((latest, row) => (row.done ? Math.max(latest, row.doneAt ?? 0) : latest), 0);
}

/**
 * The rows with the moment on each set just checked off, and the time since the set done before it. The first one has no
 * time. A set made not done loses both. A set that came back with plus or Undo keeps its own.
 */
export function stampSets<T extends Row>(before: T[], after: T[], now: number): T[] {
  const same = before.length === after.length;
  return after.map((row, index) => {
    const fresh = row.done && same && !before[index].done;
    if (row.done && !fresh) return row;
    if (!fresh && row.doneAt === undefined && row.betweenMs === undefined) return row;
    const { doneAt: _at, betweenMs: _between, ...plain } = row;
    if (!fresh) return plain as T;
    const last = lastDoneAt(before);
    return { ...plain, doneAt: now, ...(last > 0 ? { betweenMs: between(last, now) } : {}) } as T;
  });
}

/** A finished workout moved to another day: the moments of its sets move along, so opening it again still fits. */
export function shiftSets<W extends { exercises: { sets: Row[] }[] }>(workout: W, by: number): W {
  const exercises = workout.exercises.map((exercise) => ({ ...exercise, sets: exercise.sets.map((row) => (row.doneAt === undefined ? row : { ...row, doneAt: row.doneAt + by })) }));
  return { ...workout, exercises };
}
