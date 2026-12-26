import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, type } from '@/constants/theme';
import { PlaceholderButton } from '@/shell/placeholder';
import { href, screens } from '@/shell/routes';

/** Shown for an address that is not one of the app's screens. */
export default function NotFound() {
  return (
    <View style={styles.body} testID="screen-not-found">
      <Text accessibilityRole="header" style={type.title}>
        This page does not exist
      </Text>
      <Text style={type.small}>The address may be wrong, or the page may have moved.</Text>
      <PlaceholderButton
        label="Go to Home"
        testID="not-found-home"
        primary
        onPress={() => router.replace(href(screens.home.path))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, padding: spacing.lg, gap: spacing.md, backgroundColor: colors.background },
});
