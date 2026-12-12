/**
 * The Done key for number boxes on iPhone and iPad (GYM-917): a bar on top of the number keypad with one Done
 * button that closes the keypad. Closing it leaves the box, which saves a typed set weight or reps as before.
 */

import { InputAccessoryView, Keyboard, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, spacing, touchTarget } from '@/constants/theme';

export { numberDoneIds } from './number-done-bar';

export function NumberDoneBar({ id }: { id: string }) {
  return (
    <InputAccessoryView nativeID={id}>
      <View style={styles.bar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Done, close the keypad"
          testID={`${id}-button`}
          onPress={() => Keyboard.dismiss()}
          style={({ pressed }) => [styles.button, pressed && { opacity: 0.7 }]}>
          <Text style={styles.label}>Done</Text>
        </Pressable>
      </View>
    </InputAccessoryView>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.surfaceRaised,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  button: { minHeight: touchTarget, minWidth: touchTarget + 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.md },
  label: { fontFamily: fonts.bodyBold, fontSize: 17, color: colors.accent },
});
