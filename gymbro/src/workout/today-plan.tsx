/**
 * The top of the Exercise page in a workout (GYM-281, #971; Ryan, 2026-12-11): today's muscle groups ("Today: Chest
 * and Back") and the button that goes back to picking groups with today's picks kept. One slim row since GYM-343.
 */

import { DayRow } from '@/components/day-row';

export function TodayPlan({ line, onBack }: { line: string; onBack: () => void }) {
  return <DayRow line={line} prefix="Today: " onBack={onBack} testID="today-plan" />;
}
