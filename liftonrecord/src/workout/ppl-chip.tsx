/** The small Push, Pull or Legs chip shown on workouts when Workout settings turns the tags on (GYM-933). */

import { StyleSheet, Text, View } from 'react-native';

import { exerciseById } from '@/pick/library';
import { colors, fonts, radius, spacing } from '@/constants/theme';
import { useSession } from '@/state/session';

import { pplTag } from './ppl-tag';

/** The tag for a workout, or null when the switch is off, the workout is mixed, or it says nothing. */
export function pplTagFor(on: boolean, groups: string[], exerciseIds: string[]): string | null {
  if (!on) return null;
  return pplTag(groups, exerciseIds.map((id) => ({ id, group: exerciseById(id)?.group })));
}

/** Whether Workout settings has the tags on. */
export function usePplTagsOn(): boolean {
  return useSession().showPplTags;
}

export function PplChip({ tag, testID }: { tag: string | null; testID: string }) {
  if (!tag) return null;
  return (
    <View style={styles.chip} testID={testID} accessibilityLabel={`${tag} workout`}>
      <Text style={styles.text}>{tag}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  text: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.accent, letterSpacing: 0.3 },
});
