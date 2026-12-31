/**
 * Today's muscles in one slim row (Ryan, 2026-12-23, GYM-343): "Chest and Back" on the left, Change in the middle when
 * the page has it, and a button on the right back to the muscles. Shared by Pick exercises and the Exercise page.
 */

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { colors, fonts, radius, spacing, touchTarget } from '@/constants/theme';
import { allSelectedLine } from '@/home/groups';

export function DayRow({
  line,
  prefix,
  onChange,
  onBack,
  testID,
  plain,
}: {
  /** Today's muscles in words, from todayPlanLine. */
  line: string;
  /** Orange words before the muscles, such as "Today: ". */
  prefix?: string;
  /** Shows the Change button when given. */
  onChange?: () => void;
  onBack: () => void;
  /** The row's id; its parts add -line, -change and -back. */
  testID: string;
  /** No box around the row, so the words read as text and only the button looks like one (GYM-351). */
  plain?: boolean;
}) {
  return (
    <View style={[styles.row, plain && styles.rowPlain]} testID={testID}>
      {/* No line limit, so all nine muscle groups read in full on the narrowest phone (GYM-281). */}
      <Text style={styles.line} testID={`${testID}-line`} accessibilityRole="header">
        {prefix ? <Text style={styles.prefix}>{prefix}</Text> : null}
        {line || allSelectedLine}
      </Text>
      {onChange ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Change"
          testID={`${testID}-change`}
          onPress={onChange}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
          <Text style={styles.buttonText}>Change</Text>
        </Pressable>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back to muscle groups"
        testID={`${testID}-back`}
        onPress={onBack}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
        <Icon name="backDouble" size={18} color={colors.text} />
        <Text style={styles.buttonText}>Muscles</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    paddingVertical: spacing.xs,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  rowPlain: { paddingLeft: 0, paddingRight: 0, borderWidth: 0, backgroundColor: 'transparent' },
  line: { flex: 1, minWidth: 0, fontFamily: fonts.bodyBold, fontSize: 16, color: colors.text },
  prefix: { color: colors.accent },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: touchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
  },
  buttonText: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.text },
  pressed: { opacity: 0.7 },
});
