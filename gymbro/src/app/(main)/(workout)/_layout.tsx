import { Stack } from 'expo-router';

import { colors } from '@/constants/theme';

export const unstable_settings = { anchor: 'pick-exercises' };

export default function Layout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}>
      <Stack.Screen name="pick-exercises" />
      <Stack.Screen name="search-exercises" />
      <Stack.Screen name="workout" />
      <Stack.Screen name="saved-workout" />
      <Stack.Screen name="saved-workout-edit" />
    </Stack>
  );
}
