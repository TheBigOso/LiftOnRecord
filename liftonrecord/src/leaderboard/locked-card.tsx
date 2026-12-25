/**
 * The Leaderboard on the Free plan (GYM-150, GYM-145, GYM-94): one locked card and no numbers at all.
 * Go Pro opens 2a Go Pro. Done shows only after a finished workout and goes Home.
 */

import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { colors, radius, spacing, type } from '@/constants/theme';

export function LockedCard({
  title = 'Unlock with Pro to see the Leaderboard',
  line = 'Go Pro to see how you rank against friends and the world.',
  onGoPro,
  onDone,
  testID = 'locked-card',
}: {
  title?: string;
  line?: string;
  onGoPro: () => void;
  /** Shown only after a finished workout. */
  onDone?: () => void;
  testID?: string;
}) {
  return (
    <View style={styles.card} testID={testID}>
      <View style={styles.badge}>
        <Icon name="lock" size={28} color={colors.accent} />
      </View>
      <Text accessibilityRole="header" style={[type.title, styles.center]}>
        {title}
      </Text>
      <Text style={[type.body, styles.center, styles.muted]}>{line}</Text>
      <View style={styles.buttons}>
        <Button label="Go Pro" variant="primary" testID="locked-go-pro" onPress={onGoPro} style={styles.button} />
        {onDone ? <Button label="Done" variant="secondary" testID="locked-done" onPress={onDone} style={styles.button} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.xl,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  badge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
  },
  center: { textAlign: 'center' },
  muted: { color: colors.textMuted },
  buttons: { alignSelf: 'stretch', gap: spacing.md },
  button: { alignSelf: 'stretch' },
});
