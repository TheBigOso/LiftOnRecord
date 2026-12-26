/** The short message at the bottom of Social, with Undo after a Decline (GYM-87, GYM-204). */

import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, type } from '@/constants/theme';

import { clearNotice, useSocial } from './store';
import { SmallButton } from './ui';

export function NoticeBar() {
  const { notice } = useSocial();
  if (!notice) return null;
  const undo = notice.undo;
  return (
    <View style={styles.slot} pointerEvents="box-none">
      <View style={styles.bar} accessibilityLiveRegion="polite" role="status" testID="notice">
        <Text style={[type.bodyBold, styles.text]} testID="notice-text">
          {notice.text}
        </Text>
        {undo ? (
          <SmallButton
            label="Undo"
            variant="primary"
            testID="notice-undo"
            accessibilityLabel="Undo the decline"
            onPress={() => {
              clearNotice();
              undo();
            }}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  slot: { position: 'absolute', left: spacing.md, right: spacing.md, bottom: spacing.md, alignItems: 'center', zIndex: 10 },
  bar: {
    width: '100%',
    maxWidth: 560,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    paddingLeft: spacing.lg,
    paddingRight: spacing.sm,
    minHeight: 56,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.surfaceRaised,
  },
  text: { flex: 1, minWidth: 0 },
});
