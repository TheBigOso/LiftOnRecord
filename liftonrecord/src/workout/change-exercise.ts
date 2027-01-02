/**
 * Changing an exercise to the right one with its sets kept (GYM-463, issue 1214). Plain functions with no app imports,
 * so the node unit test (change-exercise.test.ts) can run them. The store (./change-exercise-store.ts) saves the results.
 */

type Row = { weight: number; reps: number; done: boolean; half?: boolean; minutes?: number };

/**
 * The sets of an exercise joined by another one's checked sets, for when the right exercise is already in the workout:
 * checked sets first, then what is still planned for the right one. The wrong one's unchecked sets are dropped. The row
 * of a half set has to be the last one (GYM-138).
 */
export function joinedSets<T extends Row>(right: T[], wrong: T[]): T[] {
  const rows = [...right.filter((row) => row.done), ...wrong.filter((row) => row.done), ...right.filter((row) => !row.done)];
  // A time still to do is not needed beside one that was logged (GYM-471).
  const kept = rows.some((row) => row.done) ? rows.filter((row) => row.done || row.minutes === undefined) : rows;
  return [...kept.filter((row) => !row.half), ...kept.filter((row) => row.half)];
}

type Going<T extends Row> = { picks: string[]; sets: Record<string, T[]>; swappedOut: string[] };

/** Whether `id` already has a place in the workout going on, so its sets are joined and not replaced. */
export function alreadyIn(going: { picks: string[]; swappedOut: string[] }, id: string): boolean {
  return going.picks.includes(id) || going.swappedOut.includes(id);
}

/**
 * The workout going on with `from` changed to `to`: the same place, and every set with its weight, reps and check.
 * `rowsOf` gives the sets an exercise shows when none are kept for it yet.
 */
export function changedGoing<T extends Row>(going: Going<T>, from: string, to: string, rowsOf: (id: string) => T[]): { picks: string[]; sets: Record<string, T[]> } {
  const { [from]: kept, ...others } = going.sets;
  const wrong = kept ?? rowsOf(from);
  const joins = alreadyIn(going, to);
  const picks = going.picks.includes(to) ? going.picks.filter((id) => id !== from) : going.picks.map((id) => (id === from ? to : id));
  return { picks, sets: { ...others, [to]: joins ? joinedSets(going.sets[to] ?? rowsOf(to), wrong) : wrong } };
}

type Exercise<T extends Row> = { id: string; name: string; sets: T[]; swappedOut?: boolean; tookMs?: number };
type Finished<T extends Row> = { groups: string[]; exercises: Exercise<T>[] };

/** A finished workout with the exercise at `index` changed to `to`, and its muscle groups following. */
export function changedFinished<T extends Row, W extends Finished<T>>(workout: W, index: number, to: { id: string; name: string }, groupOf: (id: string) => string | undefined): W {
  const wrong = workout.exercises[index];
  if (!wrong || wrong.id === to.id) return workout;
  const there = workout.exercises.findIndex((exercise) => exercise.id === to.id);
  let exercises: Exercise<T>[];
  if (there < 0) exercises = workout.exercises.map((exercise, at) => (at === index ? { ...exercise, id: to.id, name: to.name } : exercise));
  else {
    const { swappedOut, ...right } = workout.exercises[there];
    const took = (right.tookMs ?? 0) + (wrong.tookMs ?? 0);
    const joined = { ...right, ...(took > 0 ? { tookMs: took } : {}), sets: joinedSets(right.sets, wrong.sets), ...(swappedOut && wrong.swappedOut ? { swappedOut } : {}) };
    exercises = workout.exercises.map((exercise, at) => (at === there ? joined : exercise)).filter((_, at) => at !== index);
  }
  const now = new Set(exercises.map((exercise) => groupOf(exercise.id)));
  const was = groupOf(wrong.id);
  const groups = workout.groups.filter((group) => group !== was || now.has(group));
  const added = groupOf(to.id);
  return { ...workout, exercises, groups: added && !groups.includes(added) ? [...groups, added] : groups };
}
