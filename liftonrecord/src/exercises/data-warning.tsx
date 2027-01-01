/**
 * Says once, before the first 3D exercise downloads by itself, that downloads use data (GYM-465). It sits in the page, so
 * picking exercises and logging sets go on meanwhile; nothing downloads until one of the two is tapped.
 */

import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { colors, radius, spacing, type } from '@/constants/theme';

import { setAutoDownload, useDataWarning } from './auto-download';
import { DATA_USE } from './auto-rule';

export function DataWarning() {
  if (!useDataWarning()) return null;
  return (
    <View style={styles.card} testID="data-warning" accessibilityRole="alert" accessibilityLiveRegion="polite">
      <Text style={type.bodyBold}>Downloads use data</Text>
      <Text style={type.small}>{DATA_USE} You can change this on Profile, under Settings.</Text>
      <View style={styles.buttons}>
        <Button label="Turn off downloads" testID="data-warning-off" style={styles.off} onPress={() => setAutoDownload('off')} />
        <Button label="OK" variant="primary" testID="data-warning-ok" style={styles.ok} onPress={() => setAutoDownload('on')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.accent, backgroundColor: colors.surface },
  buttons: { flexDirection: 'row', gap: spacing.sm },
  off: { flex: 2, paddingHorizontal: spacing.sm },
  ok: { flex: 1, paddingHorizontal: spacing.sm },
});
