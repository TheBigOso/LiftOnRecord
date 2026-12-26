import { Stack } from 'expo-router';

import { colors } from '@/constants/theme';

export const unstable_settings = { anchor: 'social' };

export default function Layout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}>
      <Stack.Screen name="social" />
      <Stack.Screen name="consent" />
    </Stack>
  );
}
