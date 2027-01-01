/** The title and back button of a legal text where the app's frame is not drawn: before I agree, and signed out. */

import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { colors, radius, spacing, touchTarget, type } from '@/constants/theme';

export function LegalHeader({ title, onBack }: { title: string; onBack: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: insets.top + spacing.sm }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        testID="legal-back"
        onPress={onBack}
        style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
        <Icon name="back" size={20} />
        <Text style={type.bodyBold}>Back</Text>
      </Pressable>
      <Text accessibilityRole="header" style={[type.title, styles.title]}>
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  back: {
    minHeight: touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingLeft: spacing.sm,
    paddingRight: spacing.md,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceRaised,
  },
  pressed: { opacity: 0.7 },
  title: { flex: 1, minWidth: 0 },
});
