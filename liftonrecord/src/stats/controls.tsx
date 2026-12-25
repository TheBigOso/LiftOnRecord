/** Small controls for Stats: the "Show stats for" drop-down and the Share switch (GYM-65, GYM-139). */

import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing, textSize, touchTarget, type } from '@/constants/theme';

/** A button that opens its list under it. Copes with any number of exercises. */
export function ShowFor({
  options,
  value,
  onChange,
}: {
  options: { key: string; label: string }[];
  value: string;
  onChange: (key: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const current = options.find((option) => option.key === value)?.label ?? '';
  return (
    <View style={styles.wrap}>
      <Text style={type.fieldLabel}>Show stats for</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Show stats for: ${current}`}
        accessibilityState={{ expanded: open }}
        aria-expanded={open}
        testID="stats-show-for"
        onPress={() => setOpen(!open)}
        style={({ pressed }) => [styles.button, open && styles.buttonOpen, pressed && styles.pressed]}>
        <Text numberOfLines={1} style={styles.value}>
          {current}
        </Text>
        <Text style={styles.caret}>{open ? '▲' : '▼'}</Text>
      </Pressable>
      {open ? (
        <View accessibilityRole="list" style={styles.panel} testID="stats-show-for-options">
          {options.map((option) => {
            const on = option.key === value;
            return (
              <Pressable
                key={option.key}
                accessibilityRole="button"
                accessibilityLabel={option.label}
                accessibilityState={{ selected: on }}
                aria-selected={on}
                testID={`stats-show-for-${option.key}`}
                onPress={() => {
                  onChange(option.key);
                  setOpen(false);
                }}
                style={({ pressed }) => [styles.option, on && styles.optionOn, pressed && styles.pressed]}>
                <Text style={[styles.optionText, on && { color: colors.accent }]}>{option.label}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

function spaceToggles(toggle: () => void) {
  if (Platform.OS !== 'web') return {};
  return {
    onKeyDown: (event: unknown) => {
      const key = event as { key: string; preventDefault: () => void };
      if (key.key === ' ' || key.key === 'Enter') {
        key.preventDefault();
        toggle();
      }
    },
  };
}

/** An on and off switch with its words beside it. The whole row can be pressed. */
export function Toggle({
  label,
  hint,
  value,
  onChange,
  testID,
}: {
  label: string;
  hint?: string;
  value: boolean;
  onChange: (next: boolean) => void;
  testID: string;
}) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      aria-checked={value}
      accessibilityLabel={label}
      accessibilityHint={hint}
      testID={testID}
      onPress={() => onChange(!value)}
      {...(spaceToggles(() => onChange(!value)) as object)}
      style={({ pressed }) => [styles.toggleRow, pressed && styles.pressed]}>
      <View style={styles.toggleText}>
        <Text style={type.bodyBold}>{label}</Text>
        {hint ? <Text style={type.small}>{hint}</Text> : null}
      </View>
      <View style={[styles.track, value && styles.trackOn]}>
        <View style={[styles.knob, value && styles.knobOn]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs, minWidth: 0 },
  button: {
    minHeight: touchTarget + 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.background,
  },
  buttonOpen: { borderColor: colors.accent },
  value: { flex: 1, fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.text },
  caret: { fontSize: textSize.label, color: colors.textMuted },
  panel: { borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surfaceRaised, overflow: 'hidden' },
  option: { minHeight: touchTarget, justifyContent: 'center', paddingHorizontal: spacing.md },
  optionOn: { backgroundColor: colors.accentSoft },
  optionText: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.text },
  pressed: { opacity: 0.7 },
  toggleRow: { minHeight: touchTarget + 8, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  toggleText: { flex: 1, minWidth: 0, gap: 2 },
  track: { width: 52, height: 30, borderRadius: radius.full, backgroundColor: colors.line, padding: 3, justifyContent: 'center' },
  trackOn: { backgroundColor: colors.accent },
  knob: { width: 24, height: 24, borderRadius: radius.full, backgroundColor: colors.textMuted },
  knobOn: { backgroundColor: colors.text, alignSelf: 'flex-end' },
});
