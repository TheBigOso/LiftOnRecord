/** Small pieces the Leaderboard and the Weight class sheet share: a chip, a switch row and a section card. */

import { type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';

/** On the web a switch or checkbox also turns with Space (react-native-web presses on Enter by itself). */
export function spaceKey(toggle: () => void): object {
  if (Platform.OS !== 'web') return {};
  return {
    onKeyDown: (event: { key: string; preventDefault: () => void }) => {
      if (event.key === ' ') {
        event.preventDefault();
        toggle();
      }
    },
  };
}

/** A button that is either on or off, such as Friends, World or a Compare on exercise. Only shows one state at a time. */
export function Chip({
  label,
  on,
  onPress,
  testID,
  accessibilityLabel,
  mark,
}: {
  label: string;
  on: boolean;
  onPress: () => void;
  testID: string;
  accessibilityLabel?: string;
  /** A small extra word, such as "yours". */
  mark?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected: on }}
      aria-pressed={on}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, on && styles.chipOn, pressed && styles.pressed]}>
      <Text numberOfLines={2} style={[styles.chipText, on && styles.chipTextOn]}>
        {label}
      </Text>
      {mark ? <Text style={[styles.mark, on && styles.chipTextOn]}>{mark}</Text> : null}
    </Pressable>
  );
}

export function SwitchRow({
  label,
  hint,
  on,
  onChange,
  testID,
}: {
  label: string;
  hint: string;
  on: boolean;
  onChange: (next: boolean) => void;
  testID: string;
}) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ checked: on }}
      aria-checked={on}
      testID={testID}
      onPress={() => onChange(!on)}
      {...spaceKey(() => onChange(!on))}
      style={({ pressed }) => [styles.switchRow, pressed && styles.pressed]}>
      <View style={styles.switchText}>
        <Text style={type.bodyBold}>{label}</Text>
        <Text style={type.small}>{hint}</Text>
      </View>
      <View style={[styles.track, on && styles.trackOn]}>
        <View style={[styles.knob, on && styles.knobOn]} />
      </View>
    </Pressable>
  );
}

export function Section({ title, children, testID }: { title: string; children: ReactNode; testID?: string }) {
  return (
    <View style={styles.section} testID={testID}>
      <Text accessibilityRole="header" style={type.heading}>
        {title}
      </Text>
      {children}
    </View>
  );
}

/** An accent coloured link that is a full touch target. */
export function LinkButton({ label, onPress, testID, hint }: { label: string; onPress: () => void; testID: string; hint?: string }) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      accessibilityHint={hint}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
      <Text style={styles.linkText}>{label}</Text>
    </Pressable>
  );
}

export const shared = StyleSheet.create({
  pressed: { opacity: 0.7 },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});

const styles = StyleSheet.create({
  pressed: { opacity: 0.7 },
  chip: {
    minHeight: touchTarget,
    minWidth: touchTarget,
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  chipOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipText: { flexShrink: 1, fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.text, textAlign: 'center' },
  chipTextOn: { color: colors.onAccent, fontFamily: fonts.bodyBold },
  mark: { fontFamily: fonts.bodyMedium, fontSize: 12, color: colors.accent },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: touchTarget + 8, paddingVertical: spacing.xs },
  switchText: { flex: 1, minWidth: 0, gap: 2 },
  track: { width: 46, height: 26, borderRadius: 13, backgroundColor: colors.line, justifyContent: 'center', paddingHorizontal: 3 },
  trackOn: { backgroundColor: colors.accent },
  knob: { width: 20, height: 20, borderRadius: 10, backgroundColor: colors.text },
  knobOn: { alignSelf: 'flex-end', backgroundColor: colors.onAccent },
  section: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  link: { minHeight: touchTarget, minWidth: touchTarget, alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start', paddingHorizontal: spacing.xs },
  linkText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.accent },
});
