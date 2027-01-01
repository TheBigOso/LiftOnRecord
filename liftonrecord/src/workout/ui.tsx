/** Small building blocks used only by the Workout screen. */

import { type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts, radius, spacing, textSize, touchTarget, type } from '@/constants/theme';

type KeyEvent = { key: string; preventDefault: () => void };

/** A chip that can be selected (one choice in a group) or a plain action chip. */
export function Chip({
  label,
  selected,
  onPress,
  testID,
  accessibilityLabel,
  disabled,
}: {
  label: string;
  selected?: boolean;
  onPress: () => void;
  testID?: string;
  accessibilityLabel?: string;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={selected === undefined ? { disabled } : { selected, disabled }}
      aria-pressed={selected}
      disabled={disabled}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, selected && styles.chipOn, disabled && styles.disabled, pressed && styles.pressed]}>
      <Text numberOfLines={1} style={[styles.chipText, selected && styles.chipTextOn]}>
        {label}
      </Text>
    </Pressable>
  );
}

/** A minus or plus button: big, with an orange edge, so it is easy to hit between sets (Ryan, 2026-12-23, GYM-343). */
export function StepButton({
  sign,
  label,
  onPress,
  testID,
  disabled,
  round,
  small,
}: {
  sign: '-' | '+';
  label: string;
  onPress: () => void;
  testID?: string;
  disabled?: boolean;
  /** Round and white: the count of sets, so it does not look like weight and reps (GYM-384). */
  round?: boolean;
  /** On the line of a closed set, where four of them share the width (GYM-916). */
  small?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [styles.step, round && styles.stepRound, small && styles.stepSmall, disabled && styles.disabled, pressed && styles.pressed]}>
      <Text style={styles.stepText}>{sign === '-' ? '−' : '+'}</Text>
    </Pressable>
  );
}

/** An on and off switch with its words. */
export function SwitchRow({
  label,
  value,
  onChange,
  testID,
}: {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
  testID?: string;
}) {
  const toggle = () => onChange(!value);
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      aria-checked={value}
      testID={testID}
      onPress={toggle}
      {...({
        onKeyDown: (event: KeyEvent) => {
          if (event.key === ' ') {
            event.preventDefault();
            toggle();
          }
        },
      } as object)}
      style={({ pressed }) => [styles.switchRow, pressed && styles.pressed]}>
      <View style={[styles.track, value && styles.trackOn]}>
        <View style={[styles.knob, value && styles.knobOn]} />
      </View>
      <Text style={styles.switchText}>{label}</Text>
    </Pressable>
  );
}

/** A card section with a heading. onLayout lets the jump chips find it. */
export function Section({
  title,
  testID,
  onLayout,
  right,
  children,
  style,
}: {
  title?: string;
  testID?: string;
  onLayout?: (event: LayoutChangeEvent) => void;
  right?: ReactNode;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.section, style]} testID={testID} onLayout={onLayout}>
      {title ? (
        <View style={styles.sectionHead}>
          <Text accessibilityRole="header" style={[type.heading, styles.sectionTitle]}>
            {title}
          </Text>
          {right}
        </View>
      ) : null}
      {children}
    </View>
  );
}

/** A plain orange link in the text, at least 44 by 44 so it is easy to tap. */
export function LinkButton({ label, onPress, testID }: { label: string; onPress: () => void; testID?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
      <Text style={styles.linkText}>{label}</Text>
    </Pressable>
  );
}

/** A short message that a screen reader reads out. */
export function Note({ text, testID, onPress }: { text: string; testID?: string; onPress?: () => void }) {
  if (!text) return null;
  const body = (
    <Text accessibilityLiveRegion="polite" accessibilityRole="alert" style={styles.note} testID={testID}>
      {text}
    </Text>
  );
  if (!onPress) return body;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${text} Close message`} onPress={onPress} style={styles.noteHit}>
      {body}
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  // The tap-to-close message is a touch target too (validation, GYM-88).
  noteHit: { minHeight: touchTarget, justifyContent: 'center' },
  chip: {
    minHeight: touchTarget,
    minWidth: touchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipText: { fontFamily: fonts.bodySemiBold, fontSize: textSize.body, color: colors.text },
  chipTextOn: { color: colors.onAccent, fontFamily: fonts.bodyBold },
  disabled: { opacity: 0.4 },
  pressed: { opacity: 0.7 },
  step: {
    width: touchTarget + 12,
    height: touchTarget + 4,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepRound: { width: touchTarget + 4, borderRadius: radius.full, borderWidth: 1, borderColor: colors.text, backgroundColor: colors.background },
  stepSmall: { width: touchTarget, height: touchTarget, borderWidth: 1 },
  stepText: { fontFamily: fonts.bodyBold, fontSize: 30, color: colors.text, lineHeight: 34 },
  switchRow: { minHeight: touchTarget, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  track: { width: 46, height: 28, borderRadius: 14, backgroundColor: colors.line, padding: 3 },
  trackOn: { backgroundColor: colors.accent },
  knob: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.text },
  knobOn: { transform: [{ translateX: 18 }] },
  switchText: { ...type.body, flex: 1, minWidth: 0 },
  section: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  sectionTitle: { flex: 1, minWidth: 0 },
  note: {
    fontFamily: fonts.bodySemiBold,
    fontSize: textSize.body,
    color: '#FFA35C',
    backgroundColor: colors.accentSoft,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  link: { minHeight: touchTarget, minWidth: touchTarget, justifyContent: 'center', alignSelf: 'flex-start' },
  linkText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.accent },
});
