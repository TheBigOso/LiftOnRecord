/** The line under the top bar while sets are not being saved on the device (GYM-459, Ryan 2026-12-30: a full phone). */

import { Platform, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, type } from '@/constants/theme';

import { useSaveStatus } from './saved-loop';

const words = {
  full: ['Your phone is full', 'Your sets are not being saved. Free up some space and keep the app open.'],
  failing: ['Your sets are not being saved', 'Keep the app open. It keeps trying.'],
  unread: ['Your saved workouts cannot be opened', 'New sets are not being saved. Free up some space on your phone, then close the app and open it again.'],
} as const;

export function SaveWarning() {
  const status = useSaveStatus();
  if (status === 'ok') return null;
  const [title, line] = words[status === 'full' && Platform.OS === 'web' ? 'failing' : status];
  return (
    <View style={styles.box} testID="save-warning" accessibilityRole="alert" accessibilityLiveRegion="assertive">
      <Text style={type.bodyBold}>{title}</Text>
      <Text style={type.small}>{line}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    marginHorizontal: spacing.md,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.accent,
    backgroundColor: colors.surface,
  },
});
