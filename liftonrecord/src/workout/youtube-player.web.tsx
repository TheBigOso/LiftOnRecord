/**
 * Web: YouTube's own embedded player inside the Exercise page (GYM-56.1, GYM-40.5). The video plays in the
 * page; nothing leaves the app and nothing is downloaded. Phones use a web view (youtube-player.tsx, GYM-56.6).
 * "Loading the video..." shows in the box until YouTube's player has loaded.
 */

import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, type } from '@/constants/theme';

import { embedUrl, type ExerciseVideo } from './youtube';
import { videoLoadingMessage } from './youtube-embed';

export function YouTubePlayer({ video }: { video: ExerciseVideo }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <View style={styles.frame} testID={`video-player-${video.id}`}>
      {loaded ? null : (
        <View style={styles.cover} pointerEvents="none" testID="video-loading">
          <Text style={type.small}>{videoLoadingMessage}</Text>
        </View>
      )}
      <iframe
        src={embedUrl(video.id)}
        title={`${video.title}, ${video.channel}`}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
        allowFullScreen
        // YouTube's embedded player refuses to play when the page sends no referrer.
        referrerPolicy="strict-origin-when-cross-origin"
        data-testid="video-iframe"
        onLoad={() => setLoaded(true)}
        style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { width: '100%', aspectRatio: 16 / 9, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.surface },
  // Shows over the empty frame until the iframe has loaded; taps pass through it.
  cover: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
});
