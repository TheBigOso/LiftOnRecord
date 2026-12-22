/**
 * The top of the Exercise page in a workout (GYM-281, #971; Ryan, 2026-12-11): today's muscle groups in one line
 * ("Today: Chest and Back") and, right under it, a Back to muscle groups button that goes back to picking groups
 * with today's picks kept.
 */

import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { colors, fonts, radius, spacing } from '@/constants/theme';

export function TodayPlan({ line, onBack }: { line: string; onBack: () => void }) {
  return (
    <View style={styles.card} testID="today-plan">
      {/* Four lines, so all nine muscle groups read in full on the narrowest phone (GYM-281 validation, finding 1). */}
      <Text style={styles.line} numberOfLines={4} testID="today-plan-line" accessibilityRole="header">
        <Text style={styles.label}>Today: </Text>
        {line || 'No muscle groups picked yet'}
      </Text>
      <Button label="Back to muscle groups" icon="backDouble" variant="secondary" testID="today-plan-back" onPress={onBack} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.md,
    gap: spacing.sm,
  },
  line: { fontFamily: fonts.bodyBold, fontSize: 17, color: colors.text },
  label: { color: colors.accent },
});
