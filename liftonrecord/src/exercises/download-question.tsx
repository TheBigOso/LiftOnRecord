/**
 * Asks before a 3D exercise downloads (GYM-465, GYM-479), until somebody taps Keep this setting. It sits in the page, so
 * picking exercises and logging sets go on without an answer, and also after Cancel: the picture shows instead.
 */

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing, type } from '@/constants/theme';

import { answerDownload, useAsked } from './auto-download';

const answers = [
  { key: 'keep', label: 'Keep this setting', hint: 'Downloads, and does not ask again', testID: 'data-warning-ok' },
  { key: 'once', label: 'Ask every time', hint: 'Downloads, and asks again for the next exercise', testID: 'data-warning-ask' },
  { key: 'cancel', label: 'Cancel', hint: 'Goes on with the picture, without downloading', testID: 'data-warning-cancel' },
] as const;

export function DownloadQuestion() {
  const count = useAsked().length;
  if (count === 0) return null;
  return (
    <View style={styles.card} testID="data-warning" accessibilityLiveRegion="polite">
      <Text style={type.bodyBold}>{count === 1 ? 'Download this 3D exercise?' : `Download these ${count} 3D exercises?`}</Text>
      <Text style={type.small}>
        About 0.1 MB each, which counts toward your plan on mobile data. Keep this setting: always download. Ask every time: download{' '}
        {count === 1 ? 'this one' : 'these'} now. You can also go on without.
      </Text>
      <View style={styles.buttons}>
        {answers.map(({ key, label, hint, testID }) => (
          <Pressable
            key={key}
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityHint={hint}
            testID={testID}
            onPress={() => answerDownload(key)}
            style={({ pressed }) => [styles.button, key === 'keep' && styles.keep, pressed && styles.pressed]}>
            <Text style={[styles.label, key === 'keep' && styles.keepLabel]}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.accent, backgroundColor: colors.surface },
  buttons: { flexDirection: 'row', gap: spacing.sm },
  button: {
    flex: 1,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
  },
  keep: { backgroundColor: colors.accent, borderColor: colors.accent },
  label: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.text, textAlign: 'center' },
  keepLabel: { color: colors.onAccent },
  pressed: { opacity: 0.7 },
});
