/**
 * "Compared with last time" rows from the server (GYM-226): compare_with_last for the workout in progress (Workout
 * screen, Your stats) and for a finished workout of today (Stats). With nothing to ask (switch off) both stay empty,
 * and the screens use the rows made on the device (./compare-last.ts deviceRows), as before. The screens show the
 * server's rows only when they hold exactly the checked sets on the device (covers), so with no signal the device
 * copy shows and the server's takes over after the next sync.
 */

import { useEffect, useState, useSyncExternalStore } from 'react';

import type { Session } from '@/state/session';
import type { FinishedWorkout, TodayWorkout } from '@/state/today-workout';
import { allWorkouts } from '@/stats/data';

import { historySets, lastTimeSets, type CompareRow, type DeviceSet } from './compare-last';
import { lastTime } from './store';
import { trainingReads } from './training-reads';

/**
 * Last time's sets of an exercise for the workout in progress, on the device: a workout finished earlier today when
 * it has the exercise (exact weights), else the history, read the same way as each set's "Last time" line.
 */
export function lastTimeOnDevice(session: Session, today: TodayWorkout, id: string): DeviceSet[] | undefined {
  const finished = allWorkouts(today.finished, [], today.units).map((w) => ({ daysAgo: w.daysAgo, finishedAt: w.today?.finishedAt, exercises: w.exercises }));
  const fromToday = lastTimeSets(finished, id);
  if (fromToday) return fromToday;
  const last = lastTime(session, id, today.units);
  return last ? historySets(last) : undefined;
}

let current: CompareRow[] = [];
const listeners = new Set<() => void>();

/** Asks compare_with_last for the workout in progress again (after a set is sent, or a new exercise opens). */
export function refreshCompare() {
  const reads = trainingReads();
  if (!reads) return;
  reads
    .compareNow()
    .then((rows) => {
      current = rows;
      listeners.forEach((listener) => listener());
    })
    .catch((error: unknown) => console.warn('Compared with last time could not be read', error));
}

/** The server's rows for the workout in progress; empty until asked, offline, or with the switch off. */
export function useServerCompare(): CompareRow[] {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => current,
    () => current
  );
}

/** Seconds after opening at which Stats asks again, so a workout still being sent when Finish opened Stats catches up. */
const ASK_AGAIN_MS = [0, 2500, 8000];

/** The server's rows for a finished workout of today (Stats); empty with the switch off, offline or for older workouts. */
export function useFinishedCompare(workout: FinishedWorkout | undefined): CompareRow[] {
  const [answer, setAnswer] = useState<{ for: FinishedWorkout; rows: CompareRow[] } | null>(null);
  useEffect(() => {
    const reads = trainingReads();
    if (!reads || !workout) return;
    let stopped = false;
    const timers = ASK_AGAIN_MS.map((ms) =>
      setTimeout(() => {
        reads
          .compareForFinished(workout)
          .then((rows) => {
            if (!stopped && rows.length) setAnswer({ for: workout, rows });
          })
          .catch((error: unknown) => console.warn('Compared with last time could not be read', error));
      }, ms)
    );
    return () => {
      stopped = true;
      timers.forEach(clearTimeout);
    };
  }, [workout]);
  return answer && answer.for === workout ? answer.rows : [];
}
