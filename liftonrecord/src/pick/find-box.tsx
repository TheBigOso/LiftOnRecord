/**
 * The search box on the exercise step of Pick exercises (GYM-329; Ryan, 2026-12-21), right above Search all exercises.
 * Typing narrows the list under it to matching exercises from the whole library, so they are picked in place.
 */

import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Icon } from '@/components/icon';
import type { TextFieldHandle } from '@/components/text-field';
import { colors, fonts, radius, spacing, touchTarget } from '@/constants/theme';

const label = 'Search exercises by name';

export function FindBox({ value, onChange }: { value: string; onChange: (text: string) => void }) {
  const [focused, setFocused] = useState(false);
  const input = useRef<TextFieldHandle>(null);
  return (
    <View style={[styles.field, focused && styles.fieldFocused]} testID="find-box">
      <Icon name="search" size={20} color={colors.textMuted} />
      <TextInput
        ref={input}
        testID="find-exercise"
        accessibilityLabel={label}
        placeholder={label}
        placeholderTextColor={colors.textMuted}
        value={value}
        onChangeText={onChange}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        onKeyPress={(event) => {
          if (event.nativeEvent.key === 'Escape') onChange('');
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={styles.input}
      />
      {value !== '' ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          testID="find-clear"
          onPress={() => {
            onChange('');
            input.current?.focus();
          }}
          style={styles.clear}>
          <Text style={styles.clearMark}>✕</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
    paddingLeft: spacing.md,
  },
  fieldFocused: { borderColor: colors.accent, borderWidth: 2 },
  // The field draws its own focus ring, so the browser's box inside it is turned off.
  input: { flex: 1, minWidth: 0, height: '100%', color: colors.text, fontFamily: fonts.body, fontSize: 16, outlineStyle: 'none' } as object,
  clear: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  clearMark: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.textMuted },
});
