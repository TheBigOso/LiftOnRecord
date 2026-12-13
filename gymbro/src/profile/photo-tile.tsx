/**
 * One progress photo. With the stand-in (no upload), a grey frame shows the pose, the date and the words
 * "Stand-in photo" in place of the picture. With the server on, a photo that has a link shows the picture.
 */

import { type ReactNode } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { colors, fonts, radius, spacing, textSize, type } from '@/constants/theme';

import { poses, type ProgressPhoto } from './store';
import { dayText } from './units';

export function poseLabel(pose: ProgressPhoto['pose']): string {
  return poses.find((p) => p.key === pose)?.label ?? pose;
}

export function PhotoTile({
  photo,
  outline,
  emptyText = 'No photo yet',
  testID,
  children,
  tall,
}: {
  photo: ProgressPhoto | null;
  /** Shows the outline of the last photo to line up with. */
  outline?: boolean;
  emptyText?: string;
  testID?: string;
  children?: ReactNode;
  tall?: boolean;
}) {
  return (
    <View
      accessible={!children}
      accessibilityRole="image"
      accessibilityLabel={photo ? `${photo.url ? '' : 'Stand-in '}${poseLabel(photo.pose)} photo from ${dayText(photo.day)}` : emptyText}
      style={[styles.frame, tall && styles.tall, !photo && styles.empty]}
      testID={testID}>
      {outline ? <View style={styles.outline} testID={testID ? `${testID}-outline` : undefined} /> : null}
      {photo?.url ? (
        <Image source={{ uri: photo.url }} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityIgnoresInvertColors />
      ) : photo ? (
        <>
          <Icon name="user" size={tall ? 56 : 32} color={colors.iconOnTile} />
          <Text style={styles.pose}>{poseLabel(photo.pose)}</Text>
          <Text style={styles.standIn}>Stand-in photo</Text>
        </>
      ) : (
        <Text style={[type.small, styles.center]}>{emptyText}</Text>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    aspectRatio: 3 / 4,
    width: '100%',
    borderRadius: radius.md,
    backgroundColor: '#262626',
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    overflow: 'hidden',
    padding: spacing.xs,
  },
  tall: {},
  empty: { backgroundColor: colors.background, borderStyle: 'dashed', borderColor: '#4A4A4A' },
  outline: {
    position: 'absolute',
    top: '12%',
    bottom: '6%',
    left: '28%',
    right: '28%',
    borderRadius: 999,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,122,26,0.55)',
  },
  pose: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.text },
  standIn: { fontFamily: fonts.body, fontSize: textSize.label, color: colors.textMuted, textAlign: 'center' },
  center: { textAlign: 'center' },
});
