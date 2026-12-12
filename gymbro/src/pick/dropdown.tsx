/**
 * A drop-down that copes with any number of options (GYM-44, GYM-51): a button that opens a list under it.
 * MultiDropdown (GYM-910) lets several options be picked at once: each tap ticks or unticks one and the list stays
 * open; the first option ("All") clears the picks and closes it.
 */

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
      <Text style={type.label}>{label}</Text>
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

export function MultiDropdown({
  label,
  allLabel,
  summary,
  options,
  values,
  onChange,
  testID,
}: {
  label: string;
  /** The first option: picks nothing, which means all. */
  allLabel: string;
  /** What the button says for the current picks. */
  summary: string;
  options: { key: string; label: string }[];
  values: readonly string[];
  onChange: (keys: string[]) => void;
  testID: string;
}) {
  const [open, setOpen] = useState(false);
  const toggle = (key: string) => onChange(values.includes(key) ? values.filter((value) => value !== key) : [...values, key]);
  return (
    <View style={styles.wrap}>
      <Text style={type.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${summary}`}
        accessibilityState={{ expanded: open }}
        aria-expanded={open}
        testID={testID}
        onPress={() => setOpen(!open)}
        style={({ pressed }) => [styles.button, open && styles.buttonOpen, pressed && styles.pressed]}>
        <Text numberOfLines={1} style={styles.value} testID={`${testID}-summary`}>
          {summary}
        </Text>
        <Text style={styles.caret}>{open ? '▲' : '▼'}</Text>
      </Pressable>
      {open ? (
        <View accessibilityRole="list" style={styles.panel} testID={`${testID}-options`}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={allLabel}
            accessibilityState={{ selected: values.length === 0 }}
            aria-selected={values.length === 0}
            testID={`${testID}-all`}
            onPress={() => {
              onChange([]);
              setOpen(false);
            }}
            style={({ pressed }) => [styles.option, values.length === 0 && styles.optionOn, pressed && styles.pressed]}>
            <Text style={[styles.optionText, values.length === 0 && { color: colors.accent }]}>{allLabel}</Text>
          </Pressable>
          {options.map((option) => {
            const on = values.includes(option.key);
            return (
              <Pressable
                key={option.key}
                accessibilityRole="checkbox"
                accessibilityLabel={option.label}
                accessibilityState={{ checked: on }}
                aria-checked={on}
                testID={`${testID}-${option.key}`}
                onPress={() => toggle(option.key)}
                style={({ pressed }) => [styles.option, styles.optionRow, on && styles.optionOn, pressed && styles.pressed]}>
                <View style={[styles.box, on && styles.boxOn]}>{on ? <Text style={styles.tick}>✓</Text> : null}</View>
                <Text style={[styles.optionText, on && { color: colors.accent }]}>{option.label}</Text>
              </Pressable>
            );
          })}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Done"
            testID={`${testID}-done`}
            onPress={() => setOpen(false)}
            style={({ pressed }) => [styles.option, styles.done, pressed && styles.pressed]}>
            <Text style={styles.doneText}>Done</Text>
          </Pressable>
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
  optionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: spacing.sm },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: colors.textMuted, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  tick: { fontFamily: fonts.bodyBold, fontSize: 14, lineHeight: 16, color: colors.onAccent },
  done: { alignItems: 'center', borderTopWidth: 1, borderTopColor: colors.line },
  doneText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.accent },
  pressed: { opacity: 0.7 },
});
