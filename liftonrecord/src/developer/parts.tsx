/**
 * Small building blocks of the Developer panel: a section card, an on/off switch row,
 * a choice button for Bug, Change and New idea, and a small button.
 */

import { type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';

/** On the web a switch or a choice is turned with Space (and Enter), the way a keyboard person expects. */
function keyboardPress(press: () => void) {
  if (Platform.OS !== 'web') return {};
  return {
    onKeyDown: (event: unknown) => {
      const key = event as { key: string; preventDefault: () => void };
      if (key.key === ' ' || key.key === 'Enter') {
        key.preventDefault();
        press();
      }
    },
  };
}

export function Section({
  title,
  testID,
  children,
}: {
  title: string;
  testID: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.section} testID={testID} accessibilityLabel={title} role="region">
      <Text accessibilityRole="header" style={type.heading}>
        {title}
      </Text>
      {children}
    </View>
  );
}

export function SwitchRow({
  label,
  detail,
  on,
  onChange,
  testID,
}: {
  label: string;
  detail?: string;
  on: boolean;
  onChange: (next: boolean) => void;
  testID: string;
}) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: on }}
      aria-checked={on}
      accessibilityLabel={label}
      accessibilityHint={detail}
      testID={testID}
      onPress={() => onChange(!on)}
      {...(keyboardPress(() => onChange(!on)) as object)}
      style={({ pressed }) => [styles.switchRow, pressed && styles.pressed]}>
      <View style={styles.switchText}>
        <Text style={type.bodyBold}>{label}</Text>
        {detail ? <Text style={type.small}>{detail}</Text> : null}
      </View>
      <View style={[styles.track, on && styles.trackOn]}>
        <View style={[styles.knob, on && styles.knobOn]} />
      </View>
    </Pressable>
  );
}

export function ChoiceButton({
  label,
  on,
  onPress,
  testID,
}: {
  label: string;
  on: boolean;
  onPress: () => void;
  testID: string;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: on }}
      aria-checked={on}
      accessibilityLabel={label}
      testID={testID}
      onPress={onPress}
      {...(keyboardPress(onPress) as object)}
      style={({ pressed }) => [styles.choice, on && styles.choiceOn, pressed && styles.pressed]}>
      <Text numberOfLines={1} style={[styles.choiceText, on && styles.choiceTextOn]}>
        {label}
      </Text>
    </Pressable>
  );
}

/** A small button for inside a card: Approve, Edit first, Remove, a friend's name. */
export function SmallButton({
  label,
  accessibilityLabel,
  onPress,
  testID,
  primary,
  expanded,
}: {
  label: string;
  accessibilityLabel?: string;
  onPress: () => void;
  testID: string;
  primary?: boolean;
  /** For a button that opens and closes a list under it. */
  expanded?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={expanded === undefined ? undefined : { expanded }}
      aria-expanded={expanded}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [styles.small, primary && styles.smallPrimary, pressed && styles.pressed]}>
      <Text numberOfLines={1} style={[styles.smallText, primary && styles.smallTextPrimary]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  pressed: { opacity: 0.7 },
  switchRow: {
    minHeight: touchTarget + 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  switchText: { flex: 1, minWidth: 0, gap: 2 },
  track: {
    width: 48,
    height: 28,
    borderRadius: radius.full,
    padding: 3,
    backgroundColor: colors.line,
    justifyContent: 'center',
  },
  trackOn: { backgroundColor: colors.accent },
  knob: { width: 22, height: 22, borderRadius: radius.full, backgroundColor: colors.textMuted },
  knobOn: { backgroundColor: colors.text, alignSelf: 'flex-end' },
  choice: {
    flex: 1,
    minWidth: 0,
    minHeight: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
  },
  choiceOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  choiceText: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.text },
  choiceTextOn: { fontFamily: fonts.bodyBold, color: colors.onAccent },
  small: {
    minHeight: touchTarget,
    minWidth: touchTarget,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
  },
  smallPrimary: { backgroundColor: colors.accent, borderColor: colors.accent },
  smallText: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.text },
  smallTextPrimary: { fontFamily: fonts.bodyBold, color: colors.onAccent },
});
