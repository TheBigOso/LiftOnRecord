import { Tabs } from 'expo-router/js-tabs';

import { colors } from '@/constants/theme';

export const unstable_settings = { anchor: '(home)' };

/**
 * The five main places (GYM-307: Home, Muscle group, Workout, Leaderboard, AI coach) and Social. Each keeps its own history, so coming back to a place
 * finds it where the person left it (GYM-02). The buttons themselves are drawn
 * by the shell, so this navigator shows no bar of its own.
 */
export default function MainLayout() {
  return (
    <Tabs
      backBehavior="initialRoute"
      tabBar={() => null}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
      }}>
      <Tabs.Screen name="(home)" />
      <Tabs.Screen name="(muscle)" />
      <Tabs.Screen name="(workout)" />
      <Tabs.Screen name="(leaderboard)" />
      <Tabs.Screen name="(coach)" />
      {/* Social left the bar for the Menu (GYM-307). It keeps its own history like the five above. */}
      <Tabs.Screen name="(social)" />
    </Tabs>
  );
}
