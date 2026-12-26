/**
 * Phones and tablets: the video plays inside the Exercise page (GYM-56.6). YouTube's embedded player sits in a
 * web view (react-native-webview, the one new package Ryan approved on 2026-12-12) in the same box the
 * thumbnail was in. The web build uses an iframe instead (youtube-player.web.tsx).
 *
 * What the web view may do is decided in youtube-embed.ts: only YouTube's player loads in the box, a tap on a
 * YouTube link opens YouTube outside the app, everything else is stopped. The page cannot talk to the app:
 * there is no onMessage and no injected script. The video does not start by itself; the user taps play.
 *
 * "Open in YouTube" under the box is the way out when the player will not play: it opens the video's YouTube
 * page in the phone's in-app browser sheet (expo-web-browser), as the page did before this change.
 */

import Constants from 'expo-constants';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Linking, Platform, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';

import { Button } from '@/components/button';
import { colors, radius, spacing, type } from '@/constants/theme';

import { watchUrl, type ExerciseVideo } from './youtube';
import {
  decideNavigation,
  decideNewWindow,
  embedOrigin,
  embedPageHtml,
  isYouTubeLink,
  videoErrorMessage,
  videoLoadingMessage,
  videoLoadTimeoutMs,
} from './youtube-embed';

/** The app's store id (none in app.json yet, so Expo Go's own id is used until there is one). */
const origin = embedOrigin(Platform.OS === 'ios' ? Constants.expoConfig?.ios?.bundleIdentifier : Constants.expoConfig?.android?.package);

/** Opens the video's YouTube page in the in-app browser sheet; closing it comes straight back to the exercise. */
function openInYouTube(id: string) {
  WebBrowser.openBrowserAsync(watchUrl(id), {
    controlsColor: colors.accent,
    toolbarColor: colors.background,
    presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET,
  }).catch(() => undefined);
}

/** A YouTube link tapped inside the player (the logo, the title): hand it to the phone, never load it in the box. */
function openOutside(url: string) {
  if (isYouTubeLink(url)) Linking.openURL(url).catch(() => undefined);
}

type Status = 'loading' | 'ready' | 'error';

export function YouTubePlayer({ video }: { video: ExerciseVideo }) {
  const [status, setStatus] = useState<Status>('loading');
  const [attempt, setAttempt] = useState(0);
  const html = useMemo(() => embedPageHtml(video.id, `${video.title}, ${video.channel}`, origin), [video.id, video.title, video.channel]);

  // A page that never finishes loading (a very weak signal) ends on the error message, not an endless spinner.
  useEffect(() => {
    if (status !== 'loading') return;
    const timer = setTimeout(() => setStatus('error'), videoLoadTimeoutMs);
    return () => clearTimeout(timer);
  }, [status, attempt]);

  const failed = () => setStatus('error');
  const retry = () => {
    setStatus('loading');
    setAttempt((n) => n + 1);
  };

  return (
    <View style={styles.root}>
      <View style={styles.frame} testID={`video-player-${video.id}`}>
        {status === 'error' ? null : (
          <WebView
            key={attempt}
            testID="video-webview"
            source={{ html, baseUrl: `${origin}/` }}
            // Every address goes through the rule below. (With a narrower list here the package would hand
            // anything not on it to the phone to open, which is the opposite of blocking it.)
            originWhitelist={['*']}
            onShouldStartLoadWithRequest={(request) => {
              const decision = decideNavigation(request.url, origin, request.isTopFrame !== false);
              if (decision === 'outside') openOutside(request.url);
              return decision === 'load';
            }}
            onOpenWindow={(event) => {
              if (decideNewWindow(event.nativeEvent.targetUrl) === 'outside') openOutside(event.nativeEvent.targetUrl);
            }}
            onLoadEnd={() => setStatus((now) => (now === 'loading' ? 'ready' : now))}
            onError={failed}
            onHttpError={failed}
            onRenderProcessGone={failed}
            onContentProcessDidTerminate={failed}
            // The player is YouTube's own script, so scripts stay on; nothing of ours is injected.
            javaScriptEnabled
            domStorageEnabled
            javaScriptCanOpenWindowsAutomatically={false}
            // Plays in the box and never by itself.
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction
            allowsFullscreenVideo
            // Nothing from the phone is open to the page.
            allowFileAccess={false}
            allowFileAccessFromFileURLs={false}
            allowUniversalAccessFromFileURLs={false}
            geolocationEnabled={false}
            mixedContentMode="never"
            allowsLinkPreview={false}
            allowsBackForwardNavigationGestures={false}
            setBuiltInZoomControls={false}
            bounces={false}
            scrollEnabled={false}
            overScrollMode="never"
            style={styles.web}
            containerStyle={styles.web}
            accessibilityLabel={`Video player: ${video.title}, ${video.channel}`}
          />
        )}
        {status === 'loading' ? (
          <View style={styles.cover} pointerEvents="none" testID="video-loading">
            <ActivityIndicator color={colors.accent} />
            <Text style={[type.small, styles.center]}>{videoLoadingMessage}</Text>
          </View>
        ) : null}
        {status === 'error' ? (
          <View style={styles.cover} testID="video-error">
            <Text accessibilityRole="alert" style={[type.bodyBold, styles.center]}>
              {videoErrorMessage}
            </Text>
            <Button label="Try again" variant="secondary" testID="video-retry" onPress={retry} />
          </View>
        ) : null}
      </View>
      <Button label="Open in YouTube" variant="quiet" testID="video-open-outside" onPress={() => openInYouTube(video.id)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.sm },
  frame: { width: '100%', aspectRatio: 16 / 9, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.surface },
  web: { flex: 1, backgroundColor: colors.background },
  cover: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
    backgroundColor: colors.surface,
  },
  center: { textAlign: 'center' },
});
