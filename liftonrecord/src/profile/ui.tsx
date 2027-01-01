/**
 * Small building blocks shared by Profile and Progress photos: a card, a switch row,
 * a two or more way choice, a short message line, a small button and the locked card for Free.
 */

import { type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { colors, fonts, radius, spacing, textSize, touchTarget, type } from '@/constants/theme';
import { useOpenGoPro } from '@/shell/navigate';

function spaceKey(action: () => void) {
  if (Platform.OS !== 'web') return {};
  return {
    onKeyDown: (event: unknown) => {
      const key = event as { key: string; preventDefault: () => void };
      if (key.key === ' ') {
        key.preventDefault();
        action();
      }
    },
  };
}

export function Card({
  title,
  testID,
  children,
  right,
}: {
  title: string;
  testID?: string;
  children: ReactNode;
  right?: ReactNode;
}) {
  return (
    <View style={styles.card} testID={testID}>
      <View style={styles.cardHead}>
        <Text accessibilityRole="header" aria-level={2} style={[type.heading, styles.cardTitle]}>
          {title}
        </Text>
        {right}
      </View>
      {children}
    </View>
  );
}

/** One on and off setting with its words. The whole row can be pressed; Space works on the web. */
export function SwitchRow({
  label,
  hint,
  on,
  onChange,
  testID,
  disabled,
}: {
  label: string;
  hint?: string;
  on: boolean;
  onChange: (next: boolean) => void;
  testID: string;
  disabled?: boolean;
}) {
  const toggle = () => {
    if (!disabled) onChange(!on);
  };
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ checked: on, disabled: !!disabled }}
      aria-checked={on}
      disabled={disabled}
      testID={testID}
      onPress={toggle}
      {...(spaceKey(toggle) as object)}
      style={({ pressed }) => [styles.switchRow, pressed && styles.pressed, disabled && styles.disabled]}>
      <View style={styles.switchWords}>
        <Text style={type.body}>{label}</Text>
        {hint ? <Text style={type.small}>{hint}</Text> : null}
      </View>
      <View style={[styles.track, on && styles.trackOn]}>
        <View style={[styles.knob, on && styles.knobOn]} />
      </View>
    </Pressable>
  );
}

/** Picks one of a few choices, shown as a row of buttons; the picked one is orange. */
export function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
  testID,
  twoAcross,
}: {
  label: string;
  options: { key: T; label: string }[];
  value: T;
  onChange: (next: T) => void;
  testID: string;
  /** Two in a row, for longer words. */
  twoAcross?: boolean;
}) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={[styles.choiceRow, twoAcross && styles.choiceWrap]} testID={testID}>
      {options.map((option) => {
        const on = option.key === value;
        return (
          <Pressable
            key={option.key}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ checked: on }}
            aria-checked={on}
            testID={`${testID}-${option.key}`}
            onPress={() => onChange(option.key)}
            {...(spaceKey(() => onChange(option.key)) as object)}
            style={({ pressed }) => [styles.choice, twoAcross && styles.choiceHalf, on && styles.choiceOn, pressed && styles.pressed]}>
            <Text numberOfLines={1} style={[styles.choiceText, on && { color: colors.onAccent }]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** A short message after an action, read out by screen readers. */
export function Message({ text, testID, tone = 'info' }: { text: string; testID: string; tone?: 'info' | 'warn' }) {
  if (!text) return null;
  return (
    <Text
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      style={[styles.message, tone === 'warn' && styles.warn]}
      testID={testID}>
      {text}
    </Text>
  );
}

/** A compact button for inside cards. */
export function SmallButton({
  label,
  onPress,
  testID,
  primary,
  danger,
  accessibilityLabel,
  disabled,
  style,
}: {
  label: string;
  onPress: () => void;
  testID: string;
  primary?: boolean;
  danger?: boolean;
  accessibilityLabel?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [
        styles.small,
        primary && styles.smallPrimary,
        danger && styles.smallDanger,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}>
      <Text numberOfLines={1} style={[styles.smallText, primary && { color: colors.onAccent }, danger && { color: '#FF8A80' }]}>
        {label}
      </Text>
    </Pressable>
  );
}

/** The locked card a Free person sees in place of a Pro feature, with Go Pro (GYM-94). */
export function LockedCard({ text, testID }: { text: string; testID: string }) {
  const openGoPro = useOpenGoPro();
  return (
    <View style={styles.locked} testID={testID}>
      <View style={styles.lockedHead}>
        <Icon name="lock" size={20} color={colors.accent} />
        <Text style={[type.bodyBold, styles.lockedTitle]}>Pro feature</Text>
      </View>
      <Text style={type.small}>{text}</Text>
      <Button label="Go Pro" variant="primary" testID={`${testID}-go-pro`} onPress={openGoPro} />
    </View>
  );
}

/** The small "Private" label. Not a button. */
export function PrivateTag({ testID }: { testID: string }) {
  return (
    <View style={styles.tag} testID={testID}>
      <Icon name="lock" size={14} color={colors.textMuted} />
      <Text style={type.label}>Private</Text>
    </View>
  );
}

export const shared = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  grow: { flex: 1, minWidth: 0 },
  muted: { ...type.small },
});

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  cardTitle: { flex: 1, minWidth: 0 },
  switchRow: { minHeight: touchTarget + 4, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xs },
  switchWords: { flex: 1, minWidth: 0, gap: 2 },
  track: {
    width: 48,
    height: 28,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 3,
    justifyContent: 'center',
  },
  trackOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  knob: { width: 20, height: 20, borderRadius: radius.full, backgroundColor: colors.textMuted },
  knobOn: { backgroundColor: colors.onAccent, alignSelf: 'flex-end' },
  choiceRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    padding: spacing.xs,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.background,
  },
  choice: {
    flex: 1,
    minWidth: 0,
    minHeight: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
  },
  choiceWrap: { flexWrap: 'wrap' },
  choiceHalf: { flexBasis: '45%' },
  choiceOn: { backgroundColor: colors.accent },
  choiceText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.textMuted },
  message: {
    fontFamily: fonts.bodySemiBold,
    fontSize: textSize.body,
    color: colors.text,
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  warn: { color: '#FFA35C', backgroundColor: colors.accentSoft },
  small: {
    minHeight: touchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.line,
  },
  smallPrimary: { backgroundColor: colors.accent, borderColor: colors.accent },
  smallDanger: { borderColor: '#5A2A26' },
  smallText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.text },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.45 },
  locked: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  lockedHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  lockedTitle: { color: colors.accent },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.line,
    alignSelf: 'flex-start',
  },
});
