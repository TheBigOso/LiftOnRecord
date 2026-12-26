/**
 * The small body picture on workout cards (GYM-929): the groups a workout trains in orange on a grey body. It is
 * decoration, so the card keeps its own name as its accessible name.
 */

import { Image } from 'expo-image';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { bodyPictureUris } from './body-picture';

/** 48 px tall; one figure is about 29 px wide, front and back side by side about 60. */
export function BodyPicture({ groups, testID, height = 48 }: { groups: string[]; testID?: string; height?: number }) {
  const key = groups.join('|');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const pictures = useMemo(() => bodyPictureUris(groups), [key]);
  const width = Math.round((height * 100) / 168);
  return (
    <View style={styles.row} accessible={false} importantForAccessibility="no-hide-descendants" aria-hidden testID={testID}>
      {pictures.map(({ view, uri }) => (
        <Image key={view} source={{ uri }} style={{ width, height }} contentFit="contain" accessible={false} testID={testID ? `${testID}-${view}` : undefined} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 2 },
});
