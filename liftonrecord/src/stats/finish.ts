/**
 * The finish path's own sums (GYM-253): the records a finished workout set, how many planned sets were left
 * unchecked, and whether anything was logged at all.
 *
 * Kept free of imports, like the other unit-tested rule files here (bar-tone.ts, adapter.ts), so the node test
 * (finish.test.ts) loads it on its own. The types below are the shape of StatsWorkout in ./data, so the screen
 * passes its own workouts straight in. Records come back as numbers; the card words them with setText.
 *
 * STAND-IN records: worked out on the device from the workouts it holds (today's finished ones and the history).
 * A server build already says which records a checked set beats (GYM-226); when Stats reads set_records too,
 * this list should come from there.
 */

type FinishSet = { weight: number; reps: number; done: boolean };
type FinishExercise = { id: string; name: string; sets: FinishSet[] };
type FinishWorkout = { key: string; daysAgo: number; exercises: FinishExercise[]; today?: { finishedAt: number } };

export type FinishRecord = {
  id: string;
  name: string;
  /** The heaviest checked set of this workout, and the best one before it. */
  now: FinishSet;
  before: FinishSet;
};

/** The heaviest set, the one with the most reps when two weigh the same. Null for an empty list. */
function heaviest(sets: FinishSet[]): FinishSet | null {
  return sets.reduce<FinishSet | null>(
    (best, set) => (!best || set.weight > best.weight || (set.weight === best.weight && set.reps > best.reps) ? set : best),
    null
  );
}

/**
 * The exercises whose heaviest checked set beats every earlier workout's. A first time is not a record, and
 * neither is a bodyweight set, which has no weight to beat.
 */
export function recordsIn(shown: FinishWorkout, workouts: FinishWorkout[]): FinishRecord[] {
  const earlier = workouts.filter(
    (workout) =>
      workout.key !== shown.key &&
      (workout.daysAgo > shown.daysAgo ||
        (workout.daysAgo === shown.daysAgo && !!workout.today && !!shown.today && workout.today.finishedAt < shown.today.finishedAt))
  );
  const records: FinishRecord[] = [];
  for (const exercise of shown.exercises) {
    const now = heaviest(exercise.sets.filter((set) => set.done));
    if (!now || now.weight <= 0) continue;
    const before = heaviest(
      earlier.flatMap((workout) =>
        workout.exercises.filter((item) => item.id === exercise.id).flatMap((item) => item.sets.filter((set) => set.done))
      )
    );
    if (!before) continue;
    if (now.weight > before.weight || (now.weight === before.weight && now.reps > before.reps)) {
      records.push({ id: exercise.id, name: exercise.name, now, before });
    }
  }
  return records;
}

/** Planned sets that were never checked off (a half set counts as one row). */
export function unloggedSets(workout: FinishWorkout): number {
  return workout.exercises.reduce((sum, exercise) => sum + exercise.sets.filter((set) => !set.done).length, 0);
}

/** True when no set at all was checked off. */
export function nothingLogged(workout: FinishWorkout): boolean {
  return workout.exercises.every((exercise) => exercise.sets.every((set) => !set.done));
}

/** "15 sets unfinished" (Ryan, 2026-12-21), or "Workout finished." when every set was checked off. */
export function undoBarText(leftOut: number): string {
  if (leftOut <= 0) return 'Workout finished.';
  return `${leftOut} ${leftOut === 1 ? 'set' : 'sets'} unfinished`;
}

/**
 * Where a finished workout is kept, said on the page after Finish (GYM-397). Ryan, 2026-12-27: "Tell the user after
 * finishing a workout. That the data is saved on the phone and not on the cloud." Null once workouts are saved
 * online, because the message would no longer be true.
 */
export function savedWhere(web: boolean, online: boolean): { title: string; detail: string } | null {
  if (online) return null;
  return web
    ? { title: 'Saved in this browser only', detail: "This workout is not in the cloud. If you clear this browser's data, you can lose it." }
    : { title: 'Saved on this phone only', detail: 'This workout is not in the cloud. If you uninstall the app, you can lose it.' };
}
