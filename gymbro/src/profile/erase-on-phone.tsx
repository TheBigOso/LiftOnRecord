/**
 * Erase everything on this phone (Ryan, 2026-12-12), in Settings. With the server switch off everything a person
 * sets is saved only on this phone (GYM-257), and signing out keeps it, so this is the one way to start again.
 * A confirm step with two equal-sized buttons and short, plain wording (the GYM-20 consent rule) comes first.
 * After Erase the app is back to a fresh start and opens Home, which says it is done.
 * Server builds do not show it (canEraseOnPhone): there the local store belongs to the sync engine.
 */

import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, type } from '@/constants/theme';
import { useGoTo } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { canEraseOnPhone, eraseEverything } from '@/state/remember';
import { setSession } from '@/state/session';

import { SmallButton } from './ui';

export const ERASE_TITLE = 'Erase everything on this phone?';
export const ERASE_TEXT = "This removes your workouts, history, stars and settings from this phone. It can't be undone.";

export function EraseOnPhone() {
  const goTo = useGoTo();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!canEraseOnPhone) return null;

  const erase = async () => {
    if (busy) return;
    setBusy(true);
    const erased = await eraseEverything();
    setAsking(false);
    setBusy(false);
    setSession({
      todayMessage: erased ? 'Everything on this phone is erased.' : "The app is back to a fresh start, but this phone's storage could not be erased. Try again.",
    });
    goTo(screens.home.path);
  };

  if (!asking) {
    return <SmallButton label="Erase everything on this phone" danger testID="erase-phone" onPress={() => setAsking(true)} />;
  }
  return (
    <View style={styles.confirm} testID="erase-phone-confirm" role="alertdialog" aria-label={ERASE_TITLE}>
      <Text style={type.bodyBold}>{ERASE_TITLE}</Text>
      <Text style={type.small}>{ERASE_TEXT}</Text>
      <View style={styles.equal}>
        <SmallButton label="Cancel" testID="erase-phone-cancel" style={styles.equalButton} onPress={() => setAsking(false)} />
        <SmallButton label="Erase" danger testID="erase-phone-yes" style={styles.equalButton} disabled={busy} onPress={() => void erase()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // The same look as Delete all my photos (src/profile/progress-photos-screen.tsx).
  confirm: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#5A2A26',
    backgroundColor: colors.surface,
  },
  equal: { flexDirection: 'row', gap: spacing.md },
  equalButton: { flex: 1, minWidth: 0 },
});
