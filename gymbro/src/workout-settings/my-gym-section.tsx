/**
 * My gym on Workout settings (GYM-910, issue #910): optional. Every piece of kit starts on, so nothing is hidden.
 * Tapping a chip turns that kit off (or back on) right away; exercises that need kit that is off are hidden
 * everywhere exercises are listed. It is not part of Save: like the tags switch, it changes at once.
 */

import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { muscleGroups } from '@/home/groups';
import { hiddenCountIn, kitNames } from '@/pick/library';
import { resetMyGym, setHasKit, useMyGym } from '@/pick/my-gym';

/** On the web, Space and Enter toggle a chip the way a keyboard person expects. */
function keyboardToggle(toggle: () => void) {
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

export function MyGymSection() {
  const missing = useMyGym();
  const hidden = missing.length > 0 ? hiddenCountIn(muscleGroups) : 0;
  return (
    <View style={styles.section} testID="my-gym-section">
      <Text accessibilityRole="header" style={type.heading}>
        My gym
      </Text>
      <View style={styles.card}>
        <Text style={type.body} testID="my-gym-intro">
          Turn off anything your gym doesn’t have. Exercises that need it are hidden everywhere. Changes right away.
        </Text>
        <View accessibilityRole="list" aria-label="Kit at my gym" style={styles.chips} testID="my-gym-chips">
          {kitNames.map((name, index) => {
            const on = !missing.includes(index);
            const toggle = () => setHasKit(index, !on);
            return (
              <Pressable
                key={name}
                accessibilityRole="switch"
                accessibilityLabel={name}
                accessibilityState={{ checked: on }}
                aria-checked={on}
                testID={`kit-${index}`}
                onPress={toggle}
                {...(keyboardToggle(toggle) as object)}
                style={({ pressed }) => [styles.chip, on && styles.on, pressed && styles.pressed]}>
                <Text numberOfLines={1} style={[styles.chipText, on ? styles.onText : styles.offText]}>
                  {on ? name : `${name} (off)`}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text accessibilityLiveRegion="polite" style={[type.small, styles.status]} testID="my-gym-status">
          {missing.length === 0
            ? 'Everything is on, so no exercises are hidden.'
            : `${missing.length === 1 ? '1 item' : `${missing.length} items`} off. ${hidden === 1 ? '1 exercise is' : `${hidden.toLocaleString('en-US')} exercises are`} hidden.`}
        </Text>
        {missing.length > 0 ? <Button label="Turn everything back on" variant="secondary" testID="my-gym-reset" onPress={resetMyGym} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    minHeight: touchTarget,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.background,
    maxWidth: '100%',
  },
  on: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipText: { fontSize: 15 },
  onText: { color: colors.onAccent, fontFamily: fonts.bodyBold },
  offText: { color: colors.textMuted, fontFamily: fonts.bodySemiBold },
  pressed: { opacity: 0.7 },
  status: { color: colors.text },
});
