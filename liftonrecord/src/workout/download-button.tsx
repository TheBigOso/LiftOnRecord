/**
 * The down-arrow button on the 3D box (GYM-434): orange while the exercise is not on this phone, the percent while it
 * downloads, gray once it is downloaded. It took the place of the Save for offline section (Ryan, 2026-12-30).
 */

import { Pressable, StyleSheet, Text } from 'react-native';

import { Icon } from '@/components/icon';
import { colors, fonts, radius, touchTarget } from '@/constants/theme';
import { downloadNow } from '@/exercises/auto-download';
import { useDownload } from '@/exercises/model-source';

export function DownloadButton({ slug, name, onRetry }: { slug: string; name: string; /** The download failed before and is tried again. */ onRetry: () => void }) {
  const { state, percent } = useDownload(slug);
  const busy = state === 'waiting' || state === 'downloading';
  const saved = state === 'saved';
  const label = saved
    ? `${name} is downloaded`
    : state === 'waiting'
      ? `${name} is waiting to download`
      : busy
        ? `Downloading ${name}, ${percent}%`
        : state === 'failed'
          ? `The download of ${name} did not finish. Try again`
          : `Download ${name}`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: saved || busy, busy }}
      disabled={saved || busy}
      testID="download-button"
      {...({ dataSet: { state } } as object)}
      onPress={() => {
        downloadNow(slug);
        if (state === 'failed') onRetry();
      }}
      style={({ pressed }) => [styles.button, busy && styles.busy, saved && styles.saved, pressed && styles.pressed]}>
      {busy ? <Text style={styles.percent}>{percent}%</Text> : <Icon name="download" size={24} color={saved ? colors.textMuted : colors.onAccent} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: touchTarget,
    height: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  busy: { backgroundColor: colors.surfaceRaised },
  saved: { borderColor: colors.line, backgroundColor: colors.surfaceRaised },
  percent: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.text },
  pressed: { opacity: 0.7 },
});
