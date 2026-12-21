/**
 * A stand-in for a screen that has not been built yet (GYM-02).
 * It shows the screen's number and name, and buttons to the screens that open from it,
 * so every screen can be reached and checked before its own ticket lands.
 */

import { type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { useScreenSize } from '@/hooks/use-screen-size';

import { open, useGoBack } from './navigate';
import { screens, type ScreenKey } from './routes';

export function Placeholder({
  screen: key,
  opens = [],
  children,
}: {
  screen: ScreenKey;
  /** Screens that open from this one. */
  opens?: ScreenKey[];
  children?: ReactNode;
}) {
  const screen = screens[key];
  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.body}
      testID={`screen-${screen.number}`}>
      <Text style={styles.number}>{screen.number}</Text>
      <Text accessibilityRole="header" style={type.title}>
        {screen.name}
      </Text>
      <Text style={type.small}>This screen is a placeholder until its own ticket is built.</Text>
      {opens.map((target) => (
        <PlaceholderButton
          key={target}
          label={`Open ${screens[target].number} ${screens[target].name}`}
          testID={`open-${screens[target].number}`}
          onPress={() => open(screens[target].path)}
        />
      ))}
      {children}
    </ScrollView>
  );
}

/**
 * A stand-in for a sheet or a pop-up (4a, 7a, 8a). On a phone it fills the screen.
 * On tablet and computer it sits in the middle, over the covered frame.
 */
export function SheetPlaceholder({
  screen: key,
  closeLabel = 'Close',
  showClose = true,
  children,
}: {
  screen: ScreenKey;
  closeLabel?: string;
  /** False for a screen whose only ways forward are its own buttons, such as consent (GYM-163). */
  showClose?: boolean;
  children?: ReactNode;
}) {
  const screen = screens[key];
  const size = useScreenSize();
  const insets = useSafeAreaInsets();
  const back = 'back' in screen ? screen.back : undefined;
  const goBack = useGoBack();
  return (
    <View
      style={[
        styles.sheetArea,
        size === 'phone'
          ? { paddingTop: insets.top, paddingBottom: insets.bottom }
          : styles.sheetAreaWide,
      ]}
      testID={`screen-${screen.number}`}>
      <View style={[styles.sheet, size !== 'phone' && styles.sheetWide]}>
        <View style={styles.sheetHeader}>
          <Text accessibilityRole="header" style={[type.title, styles.sheetTitle]}>
            {screen.name}
          </Text>
          {back && showClose && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${closeLabel} and go back to ${back.label}`}
              testID="sheet-close"
              onPress={() => goBack(back.path)}
              style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
              <Icon name="close" />
            </Pressable>
          )}
        </View>
        <Text style={styles.number}>{screen.number}</Text>
        <Text style={type.small}>This screen is a placeholder until its own ticket is built.</Text>
        {children}
      </View>
    </View>
  );
}

export function PlaceholderButton({
  label,
  onPress,
  testID,
  primary,
}: {
  label: string;
  onPress: () => void;
  testID?: string;
  primary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [styles.button, primary && styles.primary, pressed && styles.pressed]}>
      <Text numberOfLines={1} style={[type.bodyBold, primary && { color: colors.onAccent }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  body: { padding: spacing.lg, gap: spacing.md, maxWidth: 720 },
  number: { fontSize: 56, fontFamily: fonts.displayBold, color: colors.accent },
  button: {
    minHeight: touchTarget + 4,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderCurve: 'continuous',
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.line,
  },
  primary: { backgroundColor: colors.accent, borderColor: colors.accent },
  pressed: { opacity: 0.7 },
  sheetArea: { flex: 1, backgroundColor: colors.background },
  sheetAreaWide: { alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  sheet: { flex: 1, padding: spacing.lg, gap: spacing.md, backgroundColor: colors.background },
  sheetWide: {
    flex: 0,
    width: '100%',
    maxWidth: 560,
    minHeight: 360,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.line,
  },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  sheetTitle: { flex: 1, minWidth: 0 },
  close: {
    width: touchTarget,
    height: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.surfaceRaised,
  },
});
