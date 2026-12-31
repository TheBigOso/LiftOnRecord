import type { Session } from '@/state/session';

import { pickFirstPage } from './first-page-switch';
import { yourWorkoutPage } from './your-workout/page-switch';

/** The step Pick exercises shows. Your workout (GYM-327) and the first page (GYM-362) are off, so asking for one gets the exercise step. */
export function stepShown(step: Session['pickStep']): Session['pickStep'] {
  if (step === 'workout' && !yourWorkoutPage()) return 'exercises';
  if (step === 'groups' && !pickFirstPage()) return 'exercises';
  return step;
}
