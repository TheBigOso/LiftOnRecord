/**
 * Screen 14, Muscle group (Ryan, 2026-12-14, GYM-308): every muscle group to browse, opened from the main buttons.
 * It takes over from the picker Home had. It is the same picker (src/home/muscle-groups.tsx), so its pictures, stars
 * and "tap one or several, then Next" work the same, and Next opens Pick exercises on the exercise list with those
 * groups on. The "Not trained lately" card that sat with Home's picker sits under it (how long since each group was
 * trained).
 *
 * It is also the first step of Start workout (GYM-309): Muscle group, then Pick exercises, then Your workout.
 */

import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { spacing } from '@/constants/theme';
import { MuscleGroups } from '@/home/muscle-groups';
import { NextBar } from '@/home/next-bar';
import { NotTrainedCard } from '@/home/not-trained-card';
import { useScreenSize } from '@/hooks/use-screen-size';
import { screens } from '@/shell/routes';
import { getSession, setSession } from '@/state/session';

/** Room under the content for the Next bar that floats over the bottom of the page. */
const nextBarRoom = 192;
/** From this content width the tiles take five a row, as they did on Home. */
const fiveColumnsFrom = 640;

export function MuscleGroupScreen() {
  const size = useScreenSize();
  const wide = size !== 'phone';
  const [width, setWidth] = useState(0);

  // Whatever this page opens on Pick exercises (Next, or a group under Not trained lately), Back there returns here.
  useFocusEffect(
    useCallback(() => {
      if (getSession().exercisesFrom !== 'muscle-group') setSession({ exercisesFrom: 'muscle-group' });
    }, [])
  );

  return (
    <View
      style={styles.root}
      testID={`screen-${screens.muscleGroup.number}`}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <ScrollView contentContainerStyle={[styles.body, wide && styles.bodyWide]}>
        <View style={styles.stack}>
          <MuscleGroups maxColumns={wide ? (width >= fiveColumnsFrom ? 5 : 3) : 2} />
          <NotTrainedCard />
        </View>
      </ScrollView>
      <View style={[styles.barSlot, wide && styles.barSlotWide]} pointerEvents="box-none">
        <NextBar />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { padding: spacing.lg, paddingBottom: nextBarRoom },
  bodyWide: { padding: spacing.xl, paddingBottom: nextBarRoom },
  stack: { gap: spacing.xl },
  barSlot: { position: 'absolute', left: spacing.lg, right: spacing.lg, bottom: spacing.lg },
  barSlotWide: { left: spacing.xl, right: spacing.xl, bottom: spacing.xl },
});
