/**
 * The steps of Pick exercises (GYM-51, GYM-83, GYM-81): muscle groups and exercises. The third, Your workout, shows
 * only while its page is switched on (GYM-327).
 * It is one flow: moving between steps loses no groups, picks or numbers.
 */

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useScreenSize } from '@/hooks/use-screen-size';
import { colors, fonts, radius, spacing, touchTarget } from '@/constants/theme';
import { setSession, useSession, type Session } from '@/state/session';

import { yourWorkoutPage } from './your-workout/page-switch';

const allSteps: { key: Session['pickStep']; label: string }[] = [
  { key: 'groups', label: 'Muscle groups' },
  { key: 'exercises', label: 'Exercises' },
  { key: 'workout', label: 'Your workout' },
];
const steps = yourWorkoutPage() ? allSteps : allSteps.filter((step) => step.key !== 'workout');

export function StepSwitch() {
  const session = useSession();
  const pickStep = session.pickStep === 'workout' && !yourWorkoutPage() ? 'exercises' : session.pickStep;
  const phone = useScreenSize() === 'phone';
  return (
    <View accessibilityRole="tablist" style={styles.row} testID="step-switch">
      {steps.map((step, index) => {
        const on = pickStep === step.key;
        return (
          <Pressable
            key={step.key}
            accessibilityRole="tab"
            accessibilityLabel={`Step ${index + 1}: ${step.label}`}
            accessibilityState={{ selected: on }}
            aria-selected={on}
            testID={`step-${step.key}`}
            // Leaving the Muscle groups step by the switch: Back on the exercise step returns to it (GYM-308).
            onPress={() => setSession(pickStep === 'groups' ? { pickStep: step.key, exercisesFrom: 'groups' } : { pickStep: step.key })}
            style={({ pressed }) => [styles.tab, on && styles.tabOn, pressed && styles.pressed]}>
            <Text numberOfLines={1} style={[styles.number, on && styles.textOn]}>
              {index + 1}
            </Text>
            <Text numberOfLines={1} style={[styles.label, on && styles.textOn]}>
              {phone && step.key === 'groups' ? 'Groups' : step.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.xs,
    padding: spacing.xs,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  tab: {
    flex: 1,
    minWidth: 0,
    minHeight: touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs + 2,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
  },
  tabOn: { backgroundColor: colors.accent },
  number: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.textMuted },
  label: { flexShrink: 1, fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.textMuted },
  textOn: { color: colors.onAccent },
  pressed: { opacity: 0.7 },
});
