/**
 * Coach and Stats as a sheet over the Exercise page during a workout (GYM-251, GYM-130). The Exercise page stays
 * mounted underneath, so the scroll position, the open set and a running rest timer are all kept (src/shell/over-sheet.tsx).
 */

import { CoachScreen } from '@/coach/coach-screen';
import { OverSheet } from '@/shell/over-sheet';
import { StatsScreen } from '@/stats/stats-screen';

import { closeLabel, sheetTitles, type WorkoutSheetKind } from './sheet-rules';

export type { WorkoutSheetKind } from './sheet-rules';

/** `exercise`: the exercise on the page; Stats opens on it when Stats has it. */
export function WorkoutSheet({ kind, exercise, onClose }: { kind: WorkoutSheetKind; exercise: string; onClose: () => void }) {
  return (
    <OverSheet title={sheetTitles[kind]} closeLabel={closeLabel(kind)} testID={`workout-sheet-${kind}`} testPrefix="workout-sheet" onClose={onClose}>
      {kind === 'coach' ? <CoachScreen inSheet /> : <StatsScreen inSheet focusExercise={exercise} />}
    </OverSheet>
  );
}
