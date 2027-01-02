/** Puts the muscle groups picking starts with on the day, and changes that choice (GYM-495). */

import { dayAtStart, sameAsStart, startGroupsFor, type StartGroups } from '@/home/start-groups';
import { getSession, setSession } from '@/state/session';

import { enterList, getPlace } from './list-place';

/** True while the day is in use: nothing may be ticked or unticked by itself then. */
export function dayInUse(): boolean {
  const { workoutInProgress, unfinishedEarlier, pickedExercises, loadedExercises } = getSession();
  return workoutInProgress || unfinishedEarlier || pickedExercises.length > 0 || loadedExercises.length > 0;
}

/**
 * Picking starts fresh: the app opened, or a workout ended. All is how the app has always worked, so with it nothing
 * changes here: the groups of the workout that ended stay ticked.
 */
export function startDay() {
  const start = startGroupsFor(getSession().startGroups);
  if (start !== 'all' && !dayInUse()) setSession(dayAtStart(start));
}

/** A new choice shows at once, unless the person already chose groups or exercises for today. */
export function changeStartGroups(next: StartGroups) {
  const { selectedGroups, startGroups } = getSession();
  const { ownChecks, takenOff } = getPlace();
  const untouched = !dayInUse() && !ownChecks?.length && takenOff.length === 0 && sameAsStart(selectedGroups, startGroupsFor(startGroups));
  if (!untouched) {
    setSession({ startGroups: next });
    return;
  }
  const day = dayAtStart(next);
  setSession({ startGroups: next, ...day });
  enterList(day.selectedGroups);
}
