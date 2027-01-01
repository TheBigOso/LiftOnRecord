/**
 * When 3D exercises download by themselves (GYM-464), and the downloaded ones (GYM-241), in the Settings card on Profile (the wire diagram sends the Settings menu line to
 * Profile): how much space the saved 3D animations use, and Clear, which removes them all.
 */

import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { spacing, type } from '@/constants/theme';
import { setAutoDownload } from '@/exercises/auto-download';
import { autoDownloadChoices, DATA_USE } from '@/exercises/auto-rule';
import { sizeText } from '@/exercises/model-core';
import { clearDownloads, refreshUsage, useDownloads } from '@/exercises/model-source';

import { useSession } from '@/state/session';

import { Choice, Message, SmallButton, shared } from './ui';

export function DownloadsLine() {
  const downloads = useDownloads();
  const { autoDownload } = useSession();
  const [clearing, setClearing] = useState(false);
  useFocusEffect(
    useCallback(() => {
      void refreshUsage();
    }, [])
  );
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
      <Text style={type.fieldLabel}>Download 3D exercises automatically</Text>
      <Choice twoAcross label="Download 3D exercises automatically" testID="auto-download" value={autoDownload} onChange={setAutoDownload} options={[...autoDownloadChoices]} />
      <Text style={type.small} testID="auto-download-about">
        {autoDownloadChoices.find((choice) => choice.key === autoDownload)?.about} {DATA_USE}
      </Text>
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
