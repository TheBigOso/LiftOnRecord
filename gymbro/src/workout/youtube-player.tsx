/**
 * Phones: the app has no in-page web view yet (react-native-webview is not installed and new packages wait for
 * Ryan's approval), so a tap opens YouTube's embedded player in the in-app browser sheet (expo-web-browser, the
 * same one sign-in uses). The sheet covers the Exercise page and closing it comes straight back; the app is never
 * left. The web build plays inside the page (youtube-player.web.tsx).
 */

import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import * as WebBrowser from 'expo-web-browser';

import { Button } from '@/components/button';
import { colors, radius, spacing, type } from '@/constants/theme';

import { embedUrl, type ExerciseVideo } from './youtube';

function play(id: string, startSeconds?: number) {
  WebBrowser.openBrowserAsync(embedUrl(id, startSeconds), {
    controlsColor: colors.accent,
    toolbarColor: colors.background,
    presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET,
  }).catch(() => undefined);
}

export function YouTubePlayer({ video }: { video: ExerciseVideo }) {
  const { id, startSeconds } = video;
  useEffect(() => play(id, startSeconds), [id, startSeconds]);
  return (
    <View style={styles.frame} testID={`video-player-${video.id}`}>
      <Text style={[type.bodyBold, styles.center]}>Playing in the video viewer</Text>
      <Text style={[type.small, styles.center]}>Close it to come back to this exercise.</Text>
      <Button label="Play again" variant="secondary" testID="video-play-again" onPress={() => play(id, startSeconds)} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
    backgroundColor: colors.surface,
  },
  center: { textAlign: 'center' },
});
