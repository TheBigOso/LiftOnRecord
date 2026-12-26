/**
 * Downloaded exercises (GYM-241), in the Settings card on Profile (the wire diagram sends the Settings menu line to
 * Profile): how much space the saved 3D animations use, and Clear, which removes them all (each downloads again the
 * next time its exercise is opened). Shown only in builds that download models; test builds bundle them.
 */

import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { spacing, type } from '@/constants/theme';
import { sizeText } from '@/exercises/model-core';
import { clearDownloads, models, refreshUsage, useDownloads } from '@/exercises/model-source';

import { Message, SmallButton, shared } from './ui';

export function DownloadsLine() {
  const downloads = useDownloads();
  const [clearing, setClearing] = useState(false);
  useFocusEffect(
    useCallback(() => {
      void refreshUsage();
    }, [])
  );
  if (!models.downloads) return null;
  const usage = downloads.usage;
  const line =
    usage === null
      ? 'Downloaded exercises: counting'
      : !usage.counted
        ? 'Downloaded exercises: kept by this browser, size not known'
        : usage.count === 0 && usage.bytes === 0
          ? 'Downloaded exercises: none, 0 MB'
          : `Downloaded exercises: ${usage.count} ${usage.count === 1 ? 'exercise' : 'exercises'}, ${sizeText(usage.bytes)}`;
  const empty = usage !== null && usage.counted && usage.bytes === 0;
  return (
    <View style={styles.group} testID="downloads">
      <View style={shared.row}>
        <Text style={[type.bodyBold, shared.grow]} testID="downloads-line" accessibilityLiveRegion="polite">
          {line}
        </Text>
        <SmallButton
          label="Clear"
          accessibilityLabel="Clear downloaded exercises"
          testID="downloads-clear"
          disabled={clearing || empty || Boolean(downloads.saving)}
          onPress={() => {
            setClearing(true);
            void clearDownloads().finally(() => setClearing(false));
          }}
        />
      </View>
      <Text style={type.small}>3D animations saved on this device, so they play with no signal.</Text>
      <Message text={downloads.noteFor === 'clear' ? downloads.note : ''} testID="downloads-note" />
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
});
