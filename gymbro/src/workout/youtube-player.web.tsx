/**
 * Web: YouTube's own embedded player inside the Exercise page (GYM-56.1, GYM-40.5). The video plays in the
 * page; nothing leaves the app and nothing is downloaded. Phones use youtube-player.tsx.
 */

import { StyleSheet, View } from 'react-native';

import { colors, radius } from '@/constants/theme';

import { embedUrl, type ExerciseVideo } from './youtube';

export function YouTubePlayer({ video }: { video: ExerciseVideo }) {
  return (
    <View style={styles.frame} testID={`video-player-${video.id}`}>
      <iframe
        src={embedUrl(video.id, video.startSeconds)}
        title={`${video.title}, ${video.channel}`}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
        allowFullScreen
        // YouTube's embedded player refuses to play when the page sends no referrer.
        referrerPolicy="strict-origin-when-cross-origin"
        data-testid="video-iframe"
        style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { width: '100%', aspectRatio: 16 / 9, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.surface },
});
