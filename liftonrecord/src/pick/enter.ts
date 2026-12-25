import { setSession } from '@/state/session';

/**
 * Coming to Pick exercises from Home with muscle groups chosen opens the exercise step for them
 * (GYM-51, GYM-120). With none chosen it opens the muscle groups step.
 */
export function openPickExercises(selectedGroups: string[]) {
  setSession({ pickStep: selectedGroups.length > 0 ? 'exercises' : 'groups' });
}
