/** A round button that is one of several choices: orange with black bold lettering when it is on. */

import { Platform, Pressable, StyleSheet, Text } from 'react-native';

import { colors, fonts, radius, spacing, touchTarget } from '@/constants/theme';

type Props = {
  label: string;
  /** What a screen reader says, when the label alone is not enough. */
  spoken?: string;
  on: boolean;
  /** One of several (radio), or any number of them (checkbox). */
  role: 'radio' | 'checkbox';
  testID: string;
  onPress: () => void;
};

export function ChoiceChip({ label, spoken = label, on, role, testID, onPress }: Props) {
  // On the web Enter already presses a checkbox; handling it here too would tick it twice.
  const keys = role === 'radio' ? [' ', 'Enter'] : [' '];
  const keyboard = {
    onKeyDown: (event: { key: string; preventDefault: () => void }) => {
      if (!keys.includes(event.key)) return;
      event.preventDefault();
      onPress();
    },
  };
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityLabel={spoken}
      accessibilityState={{ checked: on }}
      aria-checked={on}
      testID={testID}
      onPress={onPress}
      {...((Platform.OS === 'web' ? keyboard : {}) as object)}
      style={({ pressed }) => [styles.chip, on && styles.on, pressed && styles.pressed]}>
      <Text numberOfLines={1} style={[styles.text, on && styles.onText]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: touchTarget,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    maxWidth: '100%',
  },
  text: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.text },
  on: { backgroundColor: colors.accent, borderColor: colors.accent },
  onText: { color: colors.onAccent, fontFamily: fonts.bodyBold },
  pressed: { opacity: 0.7 },
});
