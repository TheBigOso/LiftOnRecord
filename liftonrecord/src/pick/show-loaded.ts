/**
 * A plan was just loaded as today's picks (a workout idea, Give me a workout). It opens the Workout
 * page, not started yet: its first exercise, its sets to look over or change, and Start workout (GYM-327).
 * With the Your workout page switched on it opens that instead.
 */

import { open } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { setSession } from '@/state/session';

import { startListOver } from './list-place';
import { pickFirstPage } from './first-page-switch';
import { yourWorkoutPage } from './your-workout/page-switch';

export function showLoaded(selectedGroups: string[]) {
  if (yourWorkoutPage()) {
    setSession({ selectedGroups, loadedExercises: [], pickStep: 'workout', searchText: '' });
    return;
  }
  setSession({ selectedGroups, loadedExercises: [], searchText: '' });
  open(screens.workout.path);
}

/**
 * A saved workout was just loaded (GYM-362). Ryan, 2026-12-23: "it should bring me to the muscles", already selected,
 * "and then hit next, and then it shows me" the workout's exercises. So it opens the Muscle group page with its groups
 * on, and the exercise list after it starts with these exercises, already picked.
 */
export function showSavedLoaded(selectedGroups: string[], exercises: string[]) {
  if (yourWorkoutPage() || pickFirstPage()) {
    showLoaded(selectedGroups);
    return;
  }
  setSession({ selectedGroups, loadedExercises: exercises, groupsFromPicks: [], searchText: '', startWorkoutFlow: false });
  // Its exercises come first in the list, so an older search must not hide them (GYM-481).
  startListOver();
  open(screens.muscleGroup.path);
}
