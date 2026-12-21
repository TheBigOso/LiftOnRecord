/**
 * The brand new person's card on Home (GYM-254, GYM-05): with no workout history yet, Recent workouts,
 * Favorites and Last session would all be empty, so one card says how a first workout goes instead.
 * The three steps are a real order, so they are numbered. Nothing here can be tapped, so nothing is orange.
 */

import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing, type } from '@/constants/theme';

const steps = [
  'Tap one or more muscle groups.',
  'Press Next and pick your exercises.',
  'Start your workout and check off each set as you go.',
];

export function WelcomeCard() {
  return (
    <View style={styles.card} testID="home-welcome">
      <Text accessibilityRole="header" style={type.title}>
        Your first workout
      </Text>
      <View style={styles.steps} accessibilityRole="list">
        {steps.map((step, index) => (
          <View key={step} style={styles.step} accessibilityRole="listitem">
            <View style={styles.number} aria-hidden>
              <Text style={styles.numberText}>{index + 1}</Text>
            </View>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}
      </View>
      {/* The same test id the empty Recent workouts line had, so the server check still finds it. */}
      <Text style={type.small} testID="recent-empty">
        Your recent workouts, favorites and last session numbers show up here after your first workout.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.lg,
    padding: spacing.xl,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  steps: { gap: spacing.md },
  step: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  number: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberText: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.text },
  stepText: { ...type.body, flex: 1 },
});
