import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { colors, fonts, radius, spacing, touchTarget } from '@/constants/theme';

type Variant = 'primary' | 'white' | 'secondary' | 'quiet' | 'test';

/** One button for the whole app: a primary, a white one (Finish workout only, Ryan, 2026-12-23, GYM-355), a secondary, a quiet one and the dashed test-only one. */
export function Button({
  label,
  onPress,
  variant = 'secondary',
  testID,
  style,
  lines,
  icon,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  variant?: Variant;
  testID?: string;
  style?: StyleProp<ViewStyle>;
  /** How many lines the label may take before it is cut. One by default (two for test buttons). */
  lines?: number;
  /** A white picture before the label, such as the double arrow on a back button (GYM-329). */
  icon?: IconName;
  /** Greyed out and not pressable (for example while "Send the confirmation again" waits, GYM-316). */
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={disabled ? { disabled: true } : undefined}
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.base, styles[variant], icon && styles.withIcon, pressed && !disabled && styles.pressed, disabled && styles.disabled, style]}>
      {icon ? <Icon name={icon} size={22} color={colors.text} /> : null}
      <Text
        numberOfLines={lines ?? (variant === 'test' ? 2 : 1)}
        style={[
          styles.label,
          (variant === 'primary' || variant === 'white') && { color: colors.onAccent },
          variant === 'test' && styles.testLabel,
          disabled && styles.labelDisabled,
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

/** A plain accent coloured link in the text, such as Forgot password? */
export function TextLink({
  label,
  onPress,
  testID,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  testID?: string;
  /** Greyed out and not pressable (for example while the sign-in link waits, GYM-107). */
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={disabled ? { disabled: true } : undefined}
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      hitSlop={6}
      style={({ pressed }) => [styles.link, pressed && !disabled && styles.pressed]}>
      <Text style={[styles.linkText, disabled && styles.linkTextDisabled]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  withIcon: { flexDirection: 'row', gap: spacing.sm },
  primary: { backgroundColor: colors.accent },
  white: { backgroundColor: colors.text },
  secondary: { backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.line },
  quiet: { backgroundColor: colors.surface },
  test: { minHeight: touchTarget, paddingVertical: spacing.sm, paddingHorizontal: spacing.md, borderWidth: 1, borderStyle: 'dashed', borderColor: '#5A5A5A' },
  pressed: { opacity: 0.7 },
  disabled: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  labelDisabled: { color: colors.textMuted },
  label: { fontFamily: fonts.displayBold, fontSize: 21, letterSpacing: 0.4, color: colors.text },
  testLabel: { fontFamily: fonts.bodySemiBold, fontSize: 15, letterSpacing: 0, textAlign: 'center' },
  link: { minHeight: touchTarget, justifyContent: 'center' },
  linkText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.accent },
  linkTextDisabled: { color: colors.textMuted },
});
