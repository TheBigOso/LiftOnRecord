/**
 * "Workout settings saved." on the screen Save sent the person back to: Profile or the Menu (GYM-181, GYM-182).
 * Home shows the same note on its own card. The note goes once the person leaves that screen.
 */

import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';

import { colors, radius, spacing, type } from '@/constants/theme';

import { getWorkoutSettings, savedMessage, setNoteFor, useWorkoutSettings } from './store';

function clearFor(where: string) {
  const waiting = getWorkoutSettings().noteFor;
  if (waiting === where || waiting === '*') setNoteFor('');
}

/** On a screen of the app (Profile): the note goes when the screen loses focus. */
export function WorkoutSettingsSavedNote({ where }: { where: string }) {
  useFocusEffect(useCallback(() => () => clearFor(where), [where]));
  return <Note where={where} />;
}

/** In the Menu, which the frame draws outside the screens: the note goes when the Menu closes. */
export function MenuSavedNote({ where }: { where: string }) {
  useEffect(() => () => clearFor(where), [where]);
  return <Note where={where} />;
}

function Note({ where }: { where: string }) {
  const settings = useWorkoutSettings();
  const shown = (settings.noteFor === where || settings.noteFor === '*') && settings.note.startsWith(savedMessage);
  if (!shown) return null;
  return (
    <Text accessibilityLiveRegion="polite" accessibilityRole="alert" style={styles.note} testID="workout-settings-saved-note">
      {settings.note}
    </Text>
  );
}

const styles = StyleSheet.create({
  note: {
    ...type.small,
    color: colors.text,
    backgroundColor: colors.accentSoft,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
});
