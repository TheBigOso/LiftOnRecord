import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, touchTarget, type } from '@/constants/theme';

function keyboardTick(toggle: () => void) {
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

/** A tick box with its words beside it. The whole row can be pressed. */
export function CheckBox({
  label,
  checked,
  onChange,
  testID,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  testID?: string;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      aria-checked={checked}
      accessibilityLabel={label}
      testID={testID}
      onPress={() => onChange(!checked)}
      // On the web a checkbox is ticked with Space, the way a keyboard person expects.
      {...(keyboardTick(() => onChange(!checked)) as object)}
      style={styles.row}>
      <View style={[styles.box, checked && styles.boxChecked]}>
        {checked ? <Text style={styles.tick}>✓</Text> : null}
      </View>
      <Text style={[type.body, styles.label]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: touchTarget, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  box: {
    width: 24,
    height: 24,
    borderRadius: radius.sm - 2,
    borderWidth: 2,
    borderColor: colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxChecked: { backgroundColor: colors.accent, borderColor: colors.accent },
  tick: { color: colors.onAccent, fontSize: 16, lineHeight: 18 },
  label: { flex: 1 },
});
