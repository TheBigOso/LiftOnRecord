import { BarlowCondensed_600SemiBold } from '@expo-google-fonts/barlow-condensed/600SemiBold';
import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed/700Bold';
import { Barlow_400Regular } from '@expo-google-fonts/barlow/400Regular';
import { Barlow_500Medium } from '@expo-google-fonts/barlow/500Medium';
import { Barlow_600SemiBold } from '@expo-google-fonts/barlow/600SemiBold';
import { Barlow_700Bold } from '@expo-google-fonts/barlow/700Bold';
import { useFonts } from 'expo-font';
import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { colors } from '@/constants/theme';
import { startTerms, useTermsAnswer } from '@/legal/accepted';
import { TermsGate } from '@/legal/terms-gate';
import { startSavedLoop, useSavedLoopReady } from '@/save/saved-loop';
import { useAuthReady } from '@/server/auth';
import { FrameCoverProvider } from '@/shell/frame-cover';
import { Shell } from '@/shell/shell';
import { KeepAwake } from '@/workout/keep-awake';
import { AutoClose } from '@/workout/use-auto-close';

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

// Reads the loop back from the device (GYM-315) before the first screen is drawn. With the switch off, or with
// the wide server switch on, this does nothing and the app is unchanged.
startSavedLoop();

// Whether the terms were accepted on this device (GYM-467).
startTerms();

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
  // The splash also waits for the loop saved on the device (GYM-315), so Home is never drawn with yesterday's
  // numbers missing and then filled in a moment later.
  const savedReady = useSavedLoopReady();
  const termsRead = useTermsAnswer() !== 'reading';
  const settled = fontsSettled && authReady && savedReady && termsRead;

  useEffect(() => {
    if (settled) SplashScreen.hideAsync();
  }, [settled]);

  if (!settled) return null;

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style="light" />
      <TermsGate>
        <FrameCoverProvider>
          {/* Native gestures, such as dragging the 3D model (GYM-398), work inside this view only. */}
          <GestureHandlerRootView>
            <AutoClose />
            <KeepAwake />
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
              <Stack.Screen name="terms" />
              <Stack.Screen name="privacy" />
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
          </GestureHandlerRootView>
        </FrameCoverProvider>
      </TermsGate>
    </ThemeProvider>
  );
}
