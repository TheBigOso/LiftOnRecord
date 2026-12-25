/** Small building blocks used only by Social: a card, a section heading and a compact button. */

import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';

export function Card({ children, testID, style }: { children: ReactNode; testID?: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.card, style]} testID={testID}>
      {children}
    </View>
  );
}

export function SectionTitle({ children, count }: { children: string; count?: number }) {
  return (
    <View style={styles.titleRow}>
      <Text accessibilityRole="header" style={type.heading}>
        {children}
      </Text>
      {count !== undefined ? <Text style={styles.count}>{count}</Text> : null}
    </View>
  );
}

/** A compact button for rows: 44 px high, bold lettering, never silent. */
export function SmallButton({
  label,
  onPress,
  testID,
  variant = 'secondary',
  disabled,
  accessibilityLabel,
  pressed: isOn,
  lines = 1,
  style,
}: {
  label: string;
  onPress: () => void;
  testID?: string;
  variant?: 'primary' | 'secondary' | 'quiet';
  disabled?: boolean;
  /** A fuller name for screen readers when the visible label is short. */
  accessibilityLabel?: string;
  /** For a toggle such as kudos: shown as on. */
  pressed?: boolean;
  /** How many lines the label may take before it is cut. */
  lines?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const primary = variant === 'primary' || isOn;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      aria-pressed={isOn === undefined ? undefined : isOn}
      disabled={disabled}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'quiet' && styles.quiet,
        primary && styles.primary,
        disabled && styles.disabled,
        pressed && styles.pressed,
        style,
      ]}>
      <Text numberOfLines={lines} style={[styles.label, lines > 1 && styles.center, primary && styles.labelOnAccent, disabled && styles.labelDisabled]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  titleRow: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm },
  count: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.accent },
  button: {
    minHeight: touchTarget,
    minWidth: touchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.line,
    flexShrink: 0,
  },
  quiet: { backgroundColor: 'transparent' },
  primary: { backgroundColor: colors.accent, borderColor: colors.accent },
  disabled: { backgroundColor: colors.surface, borderColor: colors.line },
  pressed: { opacity: 0.7 },
  label: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.text },
  center: { textAlign: 'center' },
  labelOnAccent: { color: colors.onAccent },
  labelDisabled: { color: colors.textMuted },
});

/** How many rows a long list shows before Show more, and how many each tap adds. */
export const pageSize = 5;

/** The rows to show of a long list, and a function that shows the next page. */
export function usePaged<T>(items: T[]): { shown: T[]; left: number; more: () => void } {
  const [count, setCount] = useState(pageSize);
  const shown = items.slice(0, count);
  return { shown, left: items.length - shown.length, more: () => setCount(count + pageSize) };
}

/** Show more under a long list. Hidden when everything is shown. */
export function ShowMore({ left, what, onPress, testID }: { left: number; what: string; onPress: () => void; testID: string }) {
  if (left <= 0) return null;
  const next = Math.min(left, pageSize);
  return (
    <SmallButton
      label={`Show more (${left})`}
      accessibilityLabel={`Show ${next} more ${what}, ${left} not shown`}
      testID={testID}
      onPress={onPress}
      variant="quiet"
    />
  );
}
