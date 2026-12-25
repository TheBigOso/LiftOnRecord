/**
 * The rules of the Coach and Stats sheet over a workout (GYM-251), kept apart from the screens so a node unit test
 * can check them (workout/sheet-rules.test.ts, run by scripts/check-stats-server.py).
 */

export type WorkoutSheetKind = 'coach' | 'stats';

/** The sheet's header. */
export const sheetTitles: Record<WorkoutSheetKind, string> = { coach: 'AI coach', stats: 'Your stats' };

/** The Close button's name, read out by screen readers. */
export function closeLabel(kind: WorkoutSheetKind): string {
  return `Close ${sheetTitles[kind]} and go back to your set`;
}

/** "Ask the coach about this exercise" and "All your stats" open a sheet only during a workout; otherwise their screens open as before. */
export function opensAsSheet(workoutInProgress: boolean): boolean {
  return workoutInProgress;
}

/** Show for in the Stats sheet starts on the exercise on the page when the workout shown has it; '' leaves Show for as it is. */
export function statsFocusKey(showForKeys: readonly string[], exercise: string | undefined): string {
  return exercise && showForKeys.includes(exercise) ? exercise : '';
}

/** How wide the sheet is: the whole screen on a phone, a side sheet at the right on tablet and computer. */
export function sheetWidth(size: 'phone' | 'tablet' | 'desktop', widths: { tablet: number; desktop: number }): number | '100%' {
  if (size === 'phone') return '100%';
  return size === 'desktop' ? widths.desktop : widths.tablet;
}
