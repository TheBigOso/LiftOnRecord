import { BarlowCondensed_600SemiBold } from '@expo-google-fonts/barlow-condensed/600SemiBold';
import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed/700Bold';
import { Barlow_400Regular } from '@expo-google-fonts/barlow/400Regular';
import { Barlow_500Medium } from '@expo-google-fonts/barlow/500Medium';
import { Barlow_600SemiBold } from '@expo-google-fonts/barlow/600SemiBold';
import { Barlow_700Bold } from '@expo-google-fonts/barlow/700Bold';
import { useFonts } from 'expo-font';
import { DarkTheme, Stack, ThemeProvider, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { colors } from '@/constants/theme';
import { useAuthReady } from '@/server/auth';
import { FrameCoverProvider } from '@/shell/frame-cover';
import { open } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { Shell } from '@/shell/shell';
import { takeReturnToWorkout, useRememberReady } from '@/state/remember';

const navigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.line,
    primary: colors.accent,
  },
};

// The splash stays up until the fonts are in, so no screen is ever drawn in the wrong typeface.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // The names here are the family names used in src/constants/theme.ts.
  const [fontsLoaded, fontError] = useFonts({
    Barlow_400Regular,
    Barlow_500Medium,
    Barlow_600SemiBold,
    Barlow_700Bold,
    BarlowCondensed_600SemiBold,
    BarlowCondensed_700Bold,
  });
  // If a font fails to load the app still opens, in the phone's own typeface.
  const fontsSettled = fontsLoaded || fontError != null;
  // Auth gate (server builds): the splash also waits for the stored sign-in to be read, so a signed-in person is
  // never sent to Sign in for a moment at start. Always ready with the switch off.
  const authReady = useAuthReady();
  // Switch off (GYM-257): the splash also waits for what was saved on the phone, so the first screen already shows
  // the person's own picks, sets and workout. Always ready in a server build.
  const rememberReady = useRememberReady();
  const settled = fontsSettled && authReady && rememberReady;
  const pathname = usePathname();

  useEffect(() => {
    if (!settled) return;
    SplashScreen.hideAsync();
    // GYM-258: opened with a workout from today still in progress: straight back to it, no question asked.
    // A moment later, so the screens under it are in place first.
    if (takeReturnToWorkout(pathname)) setTimeout(() => open(screens.workout.path), 0);
    // Only when the app has just opened; later moves between screens are the person's own.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settled]);

  if (!settled) return null;

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style="light" />
      <FrameCoverProvider>
        <Shell>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.background },
            }}>
            <Stack.Screen name="(main)" />
            <Stack.Screen name="sign-in" />
            <Stack.Screen name="ad" />
            <Stack.Screen name="go-pro" />
            <Stack.Screen name="stats" />
            <Stack.Screen name="history" />
            <Stack.Screen name="profile" />
            <Stack.Screen name="progress-photos" />
            <Stack.Screen name="workout-settings" />
            <Stack.Screen name="developer" />
            <Stack.Screen name="+not-found" />
            <Stack.Screen
              name="menu"
              options={{
                presentation: 'transparentModal',
                animation: 'none',
                contentStyle: { backgroundColor: 'transparent' },
              }}
            />
          </Stack>
        </Shell>
      </FrameCoverProvider>
    </ThemeProvider>
  );
}
