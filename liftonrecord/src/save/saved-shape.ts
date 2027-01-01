/**
 * What is kept on the device, and how it is read back (GYM-315). Pure TypeScript: no imports that run, only
 * `import type`, so the node unit test can load it without React Native.
 *
 * ONE VERSION MARKER, SET NOW, so a later change can migrate instead of wiping (the ticket asks for this). A copy
 * whose `schema` this build does not know is LEFT WHERE IT IS and not applied, never deleted: a newer build wrote
 * it, an older build must not throw it away. `migrate` is where a later version turns an older copy into this one.
 *
 * WHAT IS KEPT, and why each part is in the loop Ryan named:
 * - the workout record: the sets, reps and weights of every picked exercise, which exercise is open, when the
 *   workout started, the standard sets and reps (GYM-89.5), the unit, and every finished workout with its
 *   exercises and sets (GYM-306, so a finished workout shows on its day in the Home calendar);
 * - five fields of the session: a workout in progress (GYM-92.3), today's picks (without them a workout in
 *   progress cannot be carried on), and the planned days and planned saved workout (GYM-280.4);
 * - three fields of the saved workouts store: the saved workouts, the recently removed ones and "Last done"
 *   (GYM-249, which the store itself already records as living on the device only);
 * - the body weight log from Profile (GYM-361), so a logged weight is still there after the app closes.
 *
 * WHAT IS NOT KEPT, on purpose: who is signed in, the plan, the rest of the profile, favorites, the stand-in history, every
 * navigation field (the trail, the last screen, which step Pick exercises is on), and every open question or
 * message. None of them is the loop, and the ticket says to keep it to the loop.
 */

import type { SavedStore } from '@/pick/saved/saved-store';
import type { Profile } from '@/profile/store';
import type { Session } from '@/state/session';
import type { TodayWorkout } from '@/state/today-workout';

/** The version of the shape below. Raise it only together with a step in `migrate`. */
export const savedSchema = 1;

/** The workout record's loop fields. Every field of TodayWorkout is part of the loop, so all of them are here. */
export type SavedWorkoutPart = Pick<
  TodayWorkout,
  'name' | 'sets' | 'currentExercise' | 'startedAt' | 'standardSets' | 'standardReps' | 'standardRepsPerSet' | 'useLastTime' | 'useStandard' | 'units' | 'finished'
> & {
  /** When a set was last checked off, and a finished workout opened again (GYM-462). Not in a copy written before then. */
  lastEntryAt?: number;
  reopened?: TodayWorkout['reopened'];
  /** Exercises swapped out of the workout in progress, so their checked sets still count after a restart (GYM-462). */
  swappedOut?: string[];
};

/** The session's loop fields, and no others. */
export type SavedSessionPart = Pick<Session, 'workoutInProgress' | 'pickedExercises' | 'pickedToday' | 'plannedDays' | 'plannedSaved'> & {
  /** Starred exercises and muscle groups (GYM-341). Not in a copy written before then. */
  starredExercises?: string[];
  starredGroups?: string[];
  /** The All tile's star (GYM-445). Not in a copy written before then. */
  allStarred?: boolean;
  /** Tapping the 3D model plays it (GYM-380). Not in a copy written before then. */
  tapToPlay?: boolean;
  /** How big the exercise list is (GYM-448). Not in a copy written before then. */
  exerciseListSize?: Session['exerciseListSize'];
  /**
   * When 3D exercises download by themselves (GYM-464). Not in a copy written before then. `dataWarned` is only in a copy of
   * Pixel builds 1.7 to 1.9, where On was what the app started with and not a choice (GYM-479).
   */
  autoDownload?: Session['autoDownload'];
  dataWarned?: boolean;
};

/** The saved workouts store's kept fields. `asking`, `loaded` and `viewing` are about the screen, not the data. */
export type SavedSavedPart = Pick<SavedStore, 'saved' | 'removed' | 'lastDone'>;

/** The body weight log (GYM-361), oldest first. */
export type SavedWeighIns = Profile['weighIns'];

export type SavedLoop = {
  schema: number;
  /** When this copy was written (Date.getTime()). For the developer panel and for a later merge. */
  savedAt: number;
  /**
   * The signed-in person this copy belongs to, or '' while sign-in is a stand-in (which it is with the wide server
   * switch off). A copy is only applied when it belongs to whoever is signed in now, so two people sharing one
   * device never see each other's workouts. A copy that does not match is kept, not deleted.
   */
  forUser: string;
  /** True when the whole copy would not fit and only the newest finished workouts were written. Never silent: the change note says what this means. */
  trimmed?: boolean;
  workout: SavedWorkoutPart;
  session: SavedSessionPart;
  saved: SavedSavedPart;
  /** Not in a copy written before GYM-361. */
  weighIns?: SavedWeighIns;
};

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * An older copy brought up to `savedSchema`. Version 1 is the first, so there is nothing to bring up yet; a later
 * version adds its step here and returns the copy in today's shape. Returns null when it cannot be brought up,
 * which leaves the copy on the device untouched for a build that does understand it.
 */
export function migrate(raw: Record<string, unknown>): Record<string, unknown> | null {
  const schema = raw.schema;
  if (schema === savedSchema) return raw;
  // A copy from a newer build: leave it alone rather than read it wrongly or wipe it.
  if (typeof schema === 'number' && schema > savedSchema) return null;
  // No step exists yet for an older copy, because version 1 is the first one.
  return null;
}

/** The copy to write for the three stores as they are now. */
export function packLoop(parts: { workout: SavedWorkoutPart; session: SavedSessionPart; saved: SavedSavedPart; weighIns?: SavedWeighIns; forUser: string; savedAt: number }): SavedLoop {
  return {
    schema: savedSchema,
    savedAt: parts.savedAt,
    forUser: parts.forUser,
    workout: parts.workout,
    session: parts.session,
    saved: parts.saved,
    ...(parts.weighIns ? { weighIns: parts.weighIns } : {}),
  };
}

/** The same copy with only the newest `keep` finished workouts, for the one case where the whole copy will not fit. */
export function trimLoop(loop: SavedLoop, keep: number): SavedLoop {
  const newest = [...loop.workout.finished].sort((a, b) => b.finishedAt - a.finishedAt).slice(0, Math.max(1, keep));
  return { ...loop, trimmed: true, workout: { ...loop.workout, finished: newest } };
}

/**
 * The session part to start with. Exercises picked on an earlier day for a workout that is not going are dropped, so a
 * new day starts with nothing selected (GYM-341). Picks made today, and a workout in progress, stay.
 */
export function sessionAtStart(loop: SavedLoop, now: number): SavedSessionPart {
  const { starredExercises, starredGroups, allStarred, dataWarned, ...kept } = loop.session;
  const session = dataWarned !== undefined && kept.autoDownload === 'on' ? { ...kept, autoDownload: 'ask' as const } : kept;
  const stars = {
    ...(Array.isArray(starredExercises) ? { starredExercises } : {}),
    ...(Array.isArray(starredGroups) ? { starredGroups } : {}),
    ...(typeof allStarred === 'boolean' ? { allStarred } : {}),
  };
  const sameDay = new Date(loop.savedAt).toDateString() === new Date(now).toDateString();
  if (session.workoutInProgress || sameDay) return { ...session, ...stars };
  return { ...session, ...stars, pickedExercises: [], pickedToday: {} };
}

/**
 * The workout part to start with. The name belongs to the picks it came with, so with no picks left the next workout
 * starts without one (GYM-344). A copy from before stars were kept (GYM-341) also still holds the name of a workout
 * that was already finished, so its name is only kept while that workout is going. The sets go with the picks too: those
 * of a plan loaded on an earlier day and never started would hide last time's (GYM-470).
 */
export function workoutAtStart(loop: SavedLoop, now: number): SavedWorkoutPart {
  if (loop.session.workoutInProgress) return loop.workout;
  const olderCopy = !Array.isArray(loop.session.starredExercises);
  const picked = sessionAtStart(loop, now).pickedExercises.length > 0;
  if (!olderCopy && picked) return loop.workout;
  return { ...loop.workout, name: '', ...(picked ? {} : { sets: {} }) };
}

/**
 * The body weight log to start with, or null when the copy has none (it was written before GYM-361). An entry that does
 * not look right is left out on its own: a bad weigh-in must never cost anyone their workouts.
 */
export function weighInsAtStart(loop: SavedLoop): SavedWeighIns | null {
  if (!Array.isArray(loop.weighIns)) return null;
  return loop.weighIns.filter((entry: unknown) => {
    if (!isObject(entry) || !isObject(entry.weight)) return false;
    const { unit, value } = entry.weight;
    return Number.isInteger(entry.day) && (unit === 'lb' || unit === 'kg') && typeof value === 'number' && Number.isFinite(value) && value > 0;
  });
}

export type ReadResult =
  | { ok: true; loop: SavedLoop }
  /** Nothing to apply. `keep` true means a copy is there but is not this person's or not this version: leave it. */
  | { ok: false; keep: boolean; why: string };

/**
 * A copy read back from the device, checked part by part. Anything that does not look right is refused rather
 * than applied, so a half-written or hand-edited copy can never crash the app or show made-up numbers.
 * `forUser` is who is signed in now ('' while sign-in is a stand-in).
 */
export function unpackLoop(text: string | undefined, forUser: string): ReadResult {
  if (!text) return { ok: false, keep: false, why: 'nothing saved yet' };
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, keep: true, why: 'the saved copy is not readable' };
  }
  if (!isObject(raw)) return { ok: false, keep: true, why: 'the saved copy is not a record' };
  const brought = migrate(raw);
  if (!brought) return { ok: false, keep: true, why: `saved by schema ${String(raw.schema)}, this build reads ${savedSchema}` };
  const whose = typeof brought.forUser === 'string' ? brought.forUser : '';
  if (whose !== forUser) return { ok: false, keep: true, why: 'the saved copy belongs to another account on this device' };
  const workout = brought.workout;
  const session = brought.session;
  const saved = brought.saved;
  if (!isObject(workout) || !isObject(session) || !isObject(saved)) return { ok: false, keep: true, why: 'the saved copy is missing one of its three parts' };
  if (!isObject(workout.sets) || !Array.isArray(workout.finished)) return { ok: false, keep: true, why: 'the saved workout part is the wrong shape' };
  if (!Array.isArray(session.pickedExercises) || !isObject(session.plannedDays)) return { ok: false, keep: true, why: 'the saved session part is the wrong shape' };
  if (!Array.isArray(saved.saved) || !Array.isArray(saved.removed) || !isObject(saved.lastDone)) return { ok: false, keep: true, why: 'the saved workouts part is the wrong shape' };
  return { ok: true, loop: brought as unknown as SavedLoop };
}
