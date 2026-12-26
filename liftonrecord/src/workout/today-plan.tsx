/**
 * Today's muscle groups on the Exercise page in a workout (GYM-281, #971; Ryan, 2026-12-11): "Today: Chest and Back"
 * and the button that goes back to picking groups with today's picks kept. It sits under Sets and reps, in Picked for today's place, as plain
 * text so it does not look like a button (Ryan, 2026-12-23, GYM-351).
 */

import { DayRow } from '@/components/day-row';

export function TodayPlan({ line, onBack }: { line: string; onBack: () => void }) {
  return <DayRow line={line} prefix="Today: " onBack={onBack} testID="today-plan" plain />;
}
