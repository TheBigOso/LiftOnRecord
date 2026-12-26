import { forwardRef, type ComponentRef } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { colors, fonts, radius, spacing, type } from '@/constants/theme';

/** What a screen can do with a box: put the cursor in it. */
export type TextFieldHandle = ComponentRef<typeof TextInput>;

/** A labelled box to type in. The label sits above the box, the hint inside it. */
export const TextField = forwardRef<TextFieldHandle, TextInputProps & { label: string }>(function TextField(
  { label, style, ...props },
  ref
) {
  return (
    <View style={styles.field}>
      <Text style={type.fieldLabel}>{label}</Text>
      <TextInput
        ref={ref}
        accessibilityLabel={label}
        placeholderTextColor={colors.textMuted}
        style={[styles.input, style]}
        {...props}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  field: { gap: spacing.xs + 2 },
  input: {
    height: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
    paddingHorizontal: spacing.lg,
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: 16,
  },
});
