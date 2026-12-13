import { Redirect } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text } from 'react-native';

import { Button } from '@/components/button';
import { colors, spacing, type } from '@/constants/theme';
import { type ExerciseVideo } from '@/workout/youtube';
import { YouTubePlayer } from '@/workout/youtube-player';

function VideoReview() {
  const [playing, setPlaying] = useState(false);
  // Mirrors the pending development database entry without granting public access to pending videos.
  const video: ExerciseVideo = {
    id: 'tuwHzzPdaGc',
    title: 'Barbell Bench Press',
    channel: 'Muscle & Strength',
    startSeconds: 0,
    rating: 'match',
    source: 'GYM-40 playback review',
    watched: true,
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, maxWidth: 760, width: '100%', alignSelf: 'center' }}>
      <Text style={[type.bodyBold, { color: colors.text }]}>Barbell Bench Press video review</Text>
      <Text style={[type.body, { color: colors.text }]}>Muscle &amp; Strength. Plays from the beginning.</Text>
      {playing ? (
        <>
          <YouTubePlayer video={video} />
          <Button label="Close preview" variant="secondary" onPress={() => setPlaying(false)} />
        </>
      ) : (
        <Button label="Play review video" onPress={() => setPlaying(true)} />
      )}
    </ScrollView>
  );
}

export default function Screen() {
  return __DEV__ ? <VideoReview /> : <Redirect href="/" />;
}
