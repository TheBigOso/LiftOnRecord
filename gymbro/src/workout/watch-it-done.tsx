/**
 * The video cards of "Watch it done" on the Exercise page (GYM-56.1, GYM-56.2, GYM-40.5): one large card and a
 * list of more videos under it, each with the video's own YouTube thumbnail, a play button, the title and the
 * channel. A tap plays the video with YouTube's embedded player (youtube-player.tsx). A thumbnail that cannot
 * load shows a plain play-button card. With no signal a tap shows the "No connection" message instead.
 * The Workout screen gives this a new key for every exercise, so Next, Previous and a tap in Picked for today
 * show that exercise's videos and stop anything playing.
 */

import { Image } from 'expo-image';
import { useState, useSyncExternalStore } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { colors, fonts, radius, spacing, type } from '@/constants/theme';
import { useOnline } from '@/sync/network';

import { Note, styles as ui } from './ui';
import { YouTubePlayer } from './youtube-player';
import { channelCount, needsSecondVideo, noConnectionMessage, thumbnailUrl, videosFor, type ExerciseVideo } from './youtube';

const testBuild = __DEV__ || process.env.EXPO_PUBLIC_TEST_BUILD === '1';
/** Test builds on the web take ?offline=1 to show the no-signal state in pictures (the same switch the coach uses). */
const testOffline =
  testBuild && Platform.OS === 'web' && typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('offline') === '1';

const web = Platform.OS === 'web' && typeof window !== 'undefined';

function watchBrowser(notify: () => void) {
  if (!web) return () => undefined;
  window.addEventListener('online', notify);
  window.addEventListener('offline', notify);
  return () => {
    window.removeEventListener('online', notify);
    window.removeEventListener('offline', notify);
  };
}

/**
 * Online or not. Phones use the app's network status (NetInfo). In a browser NetInfo follows Chrome's connection
 * "change" event, which does not always come when the signal returns, so the browser's own online flag decides there.
 */
function useVideoOnline(): boolean {
  const app = useOnline();
  const browser = useSyncExternalStore(watchBrowser, () => (web ? navigator.onLine : true), () => true);
  return (web ? browser : app) && !testOffline;
}

/** The orange round play button drawn over a thumbnail. */
function PlayBadge({ size }: { size: number }) {
  const side = Math.round(size * 0.36);
  return (
    <View style={[styles.badge, { width: size, height: size }]} aria-hidden>
      <View style={[styles.triangle, { borderLeftWidth: side, borderTopWidth: side * 0.6, borderBottomWidth: side * 0.6, marginLeft: side * 0.25 }]} />
    </View>
  );
}

/** The video's YouTube thumbnail with the play button, or the plain play-button card when it cannot load. */
function Thumbnail({ video, large }: { video: ExerciseVideo; large?: boolean }) {
  const [failed, setFailed] = useState(false);
  return (
    <View style={[styles.thumb, large ? styles.thumbLarge : styles.thumbSmall]}>
      {failed ? (
        <View style={styles.fallback} testID={`video-fallback-${video.id}`} />
      ) : (
        <Image
          source={{ uri: thumbnailUrl(video.id) }}
          // Saved on the device after the first view (GYM-56).
          cachePolicy="memory-disk"
          contentFit="cover"
          transition={150}
          onError={() => setFailed(true)}
          style={StyleSheet.absoluteFill}
          testID={`video-thumb-${video.id}`}
          accessibilityIgnoresInvertColors
        />
      )}
      <PlayBadge size={large ? 64 : 36} />
    </View>
  );
}

function Labels({ video, large }: { video: ExerciseVideo; large?: boolean }) {
  return (
    <View style={large ? styles.labelsLarge : styles.labels}>
      <Text numberOfLines={2} style={large ? type.bodyBold : styles.smallTitle}>
        {video.title}
      </Text>
      <View style={styles.channelRow}>
        <Text numberOfLines={1} style={[type.small, styles.channel]}>
          {video.channel}
        </Text>
        {video.rating === 'variation' ? (
          <Text style={styles.variation} testID={`video-variation-${video.id}`}>
            Variation
          </Text>
        ) : null}
      </View>
      {video.matchScore !== undefined ? (
        <Text style={type.small} testID={`video-score-${video.id}`}>
          {video.matchScore === 5 ? 'Exact match' : 'Movement match'} {video.matchScore}/5
        </Text>
      ) : null}
    </View>
  );
}

export function WatchItDone({ exerciseId, name }: { exerciseId: string; name: string }) {
  const videos = videosFor(exerciseId);
  const online = useVideoOnline();
  const [selected, setSelected] = useState(videos[0]?.id ?? '');
  const [playing, setPlaying] = useState(false);
  const [message, setMessage] = useState('');
  const big = videos.find((video) => video.id === selected) ?? videos[0];

  if (!big) {
    return (
      <Text style={type.body} testID="videos-none">
        No video for {name} yet. It is on the list of exercises still waiting for one.
      </Text>
    );
  }

  const play = (video: ExerciseVideo) => {
    setSelected(video.id);
    if (!online) {
      setPlaying(false);
      setMessage(noConnectionMessage);
      return;
    }
    setMessage('');
    setPlaying(true);
  };
  const channels = channelCount(videos);
  const rest = videos.filter((video) => video.id !== big.id);

  return (
    <View style={styles.root} testID="videos-list" accessibilityLabel={`Videos of ${name}`}>
      <Text style={type.small} testID="videos-for">
        {name}: {videos.length === 1 ? '1 video' : `${videos.length} videos`} from {channels === 1 ? '1 channel' : `${channels} channels`}
      </Text>
      {playing && online ? (
        <View style={styles.big}>
          <YouTubePlayer key={big.id} video={big} />
          <Labels video={big} large />
          <Button
            label="Stop video"
            variant="secondary"
            testID="video-stop"
            onPress={() => setPlaying(false)}
          />
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Play video: ${big.title}, ${big.channel}`}
          testID={`video-${big.id}`}
          onPress={() => play(big)}
          style={({ pressed }) => [styles.big, pressed && ui.pressed]}>
          <Thumbnail key={big.id} video={big} large />
          <Labels video={big} large />
        </Pressable>
      )}
      <Note text={!online && playing ? noConnectionMessage : message} testID="video-offline" />
      {rest.length > 0 ? (
        <View style={styles.list} testID="videos-more">
          <Text style={type.label}>More videos</Text>
          {rest.map((video) => (
            <Pressable
              key={video.id}
              accessibilityRole="button"
              accessibilityLabel={`Play video: ${video.title}, ${video.channel}`}
              testID={`video-${video.id}`}
              onPress={() => play(video)}
              style={({ pressed }) => [styles.row, pressed && ui.pressed]}>
              <Thumbnail video={video} />
              <Labels video={video} />
            </Pressable>
          ))}
        </View>
      ) : null}
      {needsSecondVideo(videos) ? (
        <Text style={type.small} testID="videos-need-second">
          Only one channel so far. A second video from someone else is being looked for.
        </Text>
      ) : null}
      <Text style={type.small} testID="videos-unwatched">
        {videos.some((video) => video.matchScore !== undefined)
          ? 'AI compared the scored demos with the animation. Human review is pending.'
          : 'Picked from YouTube by title and description. The app team has not watched these yet.'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: spacing.md },
  big: { gap: spacing.sm },
  list: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 44 },
  thumb: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.line,
  },
  thumbLarge: { width: '100%', aspectRatio: 16 / 9 },
  thumbSmall: { width: 128, aspectRatio: 16 / 9 },
  fallback: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.surface },
  badge: { borderRadius: 9999, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  triangle: {
    width: 0,
    height: 0,
    borderStyle: 'solid',
    borderLeftColor: colors.onAccent,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  labels: { flex: 1, minWidth: 0, gap: 2 },
  labelsLarge: { gap: 2 },
  smallTitle: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.text },
  channelRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  channel: { flexShrink: 1 },
  variation: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: colors.onAccent,
    backgroundColor: colors.accent,
    borderRadius: 9999,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    overflow: 'hidden',
  },
});
