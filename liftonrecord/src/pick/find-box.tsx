/**
 * The search bar on the exercise step of Pick exercises (GYM-329), always in sight, with a slim line under it:
 * the gear at the left (GYM-493) and Filters at the right.
 * The bar only searches (Ryan, 2026-12-30, GYM-421); the filters stay minimized until their own line is tapped (GYM-422).
 * Typing narrows the list under it to matching exercises from the whole library, so they are picked in place.
 */

import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Icon } from '@/components/icon';
import type { TextFieldHandle } from '@/components/text-field';
import { colors, fonts, radius, spacing, touchTarget } from '@/constants/theme';

const label = 'Search exercises by name';

export function FindBox({
  value,
  onChange,
  filtersOpen,
  onFilters,
  filtersOn,
  onSettings,
}: {
  value: string;
  onChange: (text: string) => void;
  filtersOpen: boolean;
  onFilters: (open: boolean) => void;
  /** How many filters are set, so closing them never hides that they still work. */
  filtersOn: number;
  /** The gear: the settings of this list (GYM-493). */
  onSettings: () => void;
}) {
  const [focused, setFocused] = useState(false);
  const input = useRef<TextFieldHandle>(null);
  return (
    <View style={styles.stack} testID="find-row">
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
      <View style={styles.line}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="List settings"
          testID="list-gear"
          onPress={() => {
            input.current?.blur();
            onSettings();
          }}
          style={({ pressed }) => [styles.gear, pressed && styles.pressed]}>
          <Icon name="gear" size={24} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${filtersOpen ? 'Close' : 'Open'} the filters${filtersOn > 0 ? `, ${filtersOn} on` : ''}`}
          accessibilityState={{ expanded: filtersOpen }}
          aria-expanded={filtersOpen}
          testID="filters-toggle"
          onPress={() => {
            // The keyboard steps aside, so the filters or the list have the room.
            input.current?.blur();
            onFilters(!filtersOpen);
          }}
          style={({ pressed }) => [styles.toggle, pressed && styles.pressed]}>
          <Text style={styles.toggleText}>Filters</Text>
          {filtersOn > 0 ? <Text style={styles.count}>{filtersOn} on</Text> : null}
          <View style={styles.sign}>
            <View style={styles.signLine} />
            {filtersOpen ? null : <View style={[styles.signLine, styles.signUp]} />}
          </View>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.xs },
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
  line: { flexDirection: 'row', alignItems: 'center' },
  // Its drawing lines up with the search bar's magnifying glass.
  gear: { width: 52, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  toggle: { flex: 1, height: touchTarget, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: spacing.sm, paddingHorizontal: spacing.md },
  toggleText: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.text },
  count: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.accentText },
  sign: { width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  signLine: { position: 'absolute', width: 18, height: 2.5, borderRadius: 2, backgroundColor: colors.text },
  signUp: { transform: [{ rotate: '90deg' }] },
  pressed: { opacity: 0.7 },
  clearMark: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.textMuted },
});
