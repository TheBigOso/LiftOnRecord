/**
 * How long the workout has been going, beside the profile icon in the top bar (Ryan, 2026-12-31, GYM-473): "the timer
 * should be your full workout. And it should just be up top." Only to look at. It is worked out from the saved start
 * of the workout, the same one Stats measures with, so it is right after a restart or a locked phone. It is not a rest
 * timer: Ryan took that out (GYM-85).
 */

import { StyleSheet, Text } from 'react-native';

import { spacing, type } from '@/constants/theme';
import { useSession } from '@/state/session';
import { useTodayWorkout } from '@/state/today-workout';

import { between } from './times';
import { useSeconds } from './use-seconds';
import { clockText, spokenTime } from './workout-time';

/** The start of the workout that is going, or 0 when there is none. */
export function useWorkoutStart(): number {
  const { workoutInProgress } = useSession();
  const { startedAt } = useTodayWorkout();
  return workoutInProgress ? startedAt : 0;
}

/** `tight` is for narrow phones, where Add more exercises leaves little room. */
export function WorkoutTimer({ tight = false }: { tight?: boolean }) {
  const startedAt = useWorkoutStart();
  return startedAt > 0 ? <Ticking startedAt={startedAt} tight={tight} /> : null;
}

/** Apart from the top bar, so only these numbers are drawn again each second. */
function Ticking({ startedAt, tight }: { startedAt: number; tight: boolean }) {
  const time = between(startedAt, useSeconds());
  return (
    <Text
      role="timer"
      aria-live="off"
      accessibilityLabel={`Workout time, ${spokenTime(time)}`}
      testID="workout-timer"
      numberOfLines={1}
      maxFontSizeMultiplier={1.2}
      style={[styles.time, tight && styles.tight]}>
      {clockText(time)}
    </Text>
  );
}

const styles = StyleSheet.create({
  // Every number is as wide as the next, so the time does not jump.
  time: { ...type.bodyBold, flexShrink: 0, fontVariant: ['tabular-nums'] },
  tight: { fontSize: 14, marginLeft: -spacing.sm },
});
