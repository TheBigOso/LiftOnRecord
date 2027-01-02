/**
 * The time of an exercise (GYM-487, issue 1238) and the time since the last set (GYM-484, issue 1235). Both count up and
 * are only to look at: they are changed after Finish (./change-times-sheet.tsx). Neither is a rest timer: no countdown, no
 * sound (GYM-85).
 */

import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, type } from '@/constants/theme';

import { between } from './times';
import { useSeconds } from './use-seconds';
import { clockText, spokenTime } from './workout-time';

/** What an exercise has had so far, and since when it is counting. */
export type Counting = { before: number; since: number };

/** In the upper right of an open exercise. */
export function ExerciseTimer({ before, since }: Counting) {
  const time = before + between(since, useSeconds());
  return (
    <View accessible role="timer" aria-live="off" accessibilityLabel={`Time on this exercise, ${spokenTime(time)}`} style={styles.exercise}>
      <Text testID="exercise-timer" numberOfLines={1} maxFontSizeMultiplier={1.2} style={styles.big}>
        {clockText(time)}
      </Text>
      <Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={styles.what}>
        This exercise
      </Text>
    </View>
  );
}

/** At the right end of the set that is up next. */
export function SetTimer({ since, open }: { since: number; open: boolean }) {
  const time = between(since, useSeconds());
  return (
    <Text role="timer" aria-live="off" accessibilityLabel={`Since the last set, ${spokenTime(time)}`} testID="set-timer" numberOfLines={1} maxFontSizeMultiplier={1.2} style={[styles.set, styles.running, open && styles.top]}>
      {clockText(time)}
    </Text>
  );
}

/** The same place on a set that is done: the time it took to get there from the set before. */
export function SetTime({ ms, open, testID }: { ms: number; open: boolean; testID: string }) {
  return (
    <Text accessibilityLabel={`${clockText(ms)} after the set before`} testID={testID} numberOfLines={1} maxFontSizeMultiplier={1.2} style={[styles.set, open && styles.top]}>
      {clockText(ms)}
    </Text>
  );
}

const styles = StyleSheet.create({
  exercise: { alignItems: 'flex-end', flexShrink: 0 },
  // Every number is as wide as the next, so the time does not jump.
  big: { fontFamily: fonts.bodyBold, fontSize: 20, lineHeight: 24, color: colors.text, fontVariant: ['tabular-nums'] },
  what: { ...type.small, fontSize: 12, lineHeight: 15 },
  set: { alignSelf: 'center', flexShrink: 0, paddingRight: 10, fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.textMuted, fontVariant: ['tabular-nums'] },
  // An open set has more lines: the time stays beside the first one.
  top: { alignSelf: 'flex-start', paddingTop: 7 },
  running: { fontFamily: fonts.bodyBold, color: colors.text },
});
