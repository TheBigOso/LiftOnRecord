/** A drop-down that copes with any number of options (GYM-44, GYM-51): a button that opens a list under it. */

import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing, textSize, touchTarget, type } from '@/constants/theme';

export function Dropdown({
  label,
  options,
  value,
  onChange,
  testID,
}: {
  label: string;
  options: { key: string; label: string }[];
  value: string;
  onChange: (key: string) => void;
  testID: string;
}) {
  const [open, setOpen] = useState(false);
  const current = options.find((option) => option.key === value)?.label ?? '';
  return (
    <View style={styles.wrap}>
      <Text style={type.fieldLabel}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${current}`}
        accessibilityState={{ expanded: open }}
        aria-expanded={open}
        testID={testID}
        onPress={() => setOpen(!open)}
        style={({ pressed }) => [styles.button, open && styles.buttonOpen, pressed && styles.pressed]}>
        <Text numberOfLines={1} style={styles.value}>
          {current}
        </Text>
        <Text style={styles.caret}>{open ? '▲' : '▼'}</Text>
      </Pressable>
      {open ? (
        <View accessibilityRole="list" style={styles.panel} testID={`${testID}-options`}>
          {options.map((option) => {
            const on = option.key === value;
            return (
              <Pressable
                key={option.key}
                accessibilityRole="button"
                accessibilityLabel={option.label}
                accessibilityState={{ selected: on }}
                aria-selected={on}
                testID={`${testID}-${option.key}`}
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

const styles = StyleSheet.create({
  wrap: { flex: 1, minWidth: 140, gap: 4 },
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
    backgroundColor: colors.surface,
  },
  buttonOpen: { borderColor: colors.accent },
  value: { flex: 1, fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.text },
  caret: { fontSize: textSize.label, color: colors.textMuted },
  panel: { borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surfaceRaised, overflow: 'hidden' },
  option: { minHeight: touchTarget, justifyContent: 'center', paddingHorizontal: spacing.md },
  optionOn: { backgroundColor: colors.accentSoft },
  optionText: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.text },
  pressed: { opacity: 0.7 },
});
