/**
 * Change, beside the title of Pick exercises (Ryan, 2026-12-30, GYM-424): back to the muscle groups, from the exercise
 * list only. It took the place of the row under the title with today's muscles, Change and Muscles (GYM-341), so more
 * exercises fit. The muscles are still said to a screen reader, and shown in the Muscle group filter.
 */

import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, fonts, radius, spacing, touchTarget } from '@/constants/theme';
import { joinGroups } from '@/home/groups';
import { setSession, useSession } from '@/state/session';

import { exercisesBackToMuscleGroup } from './back-trail';
import { useGoBack } from './navigate';
import { screens } from './routes';

export function ChangeMuscles() {
  const { selectedGroups, exercisesFrom, trail } = useSession();
  const goBack = useGoBack();
  // Opened from the Muscle group page (GYM-308, GYM-309), it returns to that page; otherwise to the Muscle groups step.
  const change = () => (exercisesBackToMuscleGroup(exercisesFrom, trail) ? goBack(screens.muscleGroup.path) : setSession({ pickStep: 'groups' }));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Change muscle groups. Today: ${joinGroups(selectedGroups) || 'none picked'}`}
      testID="change-muscles"
      onPress={change}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <Text numberOfLines={1} style={styles.text}>
        Change
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: touchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
  },
  text: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.text },
  pressed: { opacity: 0.7 },
});
