/**
 * A plan was just loaded as today's picks (a saved workout, a workout idea, Give me a workout). It opens the Workout
 * page, not started yet: its first exercise, its sets to look over or change, and Start workout (GYM-327).
 * With the Your workout page switched on it opens that instead.
 */

import { open } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { setSession } from '@/state/session';

import { yourWorkoutPage } from './your-workout/page-switch';

export function showLoaded(selectedGroups: string[]) {
  if (yourWorkoutPage()) {
    setSession({ selectedGroups, pickStep: 'workout', searchText: '' });
    return;
  }
  setSession({ selectedGroups, searchText: '' });
  open(screens.workout.path);
}
