/**
 * Fresh ideas (GYM-908, #908), on Home under Not trained lately: five exercises from the muscle groups the person
 * trains that they have never tried or not done in 30 days or more, worked out on the phone from their own logs.
 * Dropped exercises (longest gap first) lead, then never tried ones, most common first. Shuffle draws another five.
 * The Equipment filter is the same one as on the exercise list, so both follow one choice. Tapping an idea opens its
 * Exercise page. An exercise logged today leaves the card the next time Home shows. The card hides until there is
 * a finished workout.
 */

import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { colors, fonts, spacing, touchTarget, type } from '@/constants/theme';
import { Dropdown } from '@/pick/dropdown';
import { equipmentOptions, setEquipmentFilter, useEquipmentFilter } from '@/pick/equipment-filter';
import { listOrder } from '@/pick/exercise-step';
import { equipmentNames, exerciseById, exercisesIn } from '@/pick/library';
import { useGoTo } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { setSession } from '@/state/session';

import { cardStyle, ForwardIcon, useWorkoutDays } from './day-workouts';
import { freshAfterDays, freshIdeas, freshPool, ideaLine, lastDone, trainedGroups } from './fresh-ideas';
import { hasLogs, rankedGroups } from './not-trained';

export function FreshIdeasCard() {
  const { today, days } = useWorkoutDays();
  const equipment = useEquipmentFilter();
  const goTo = useGoTo();
  const [seed, setSeed] = useState(0);
  const last = useMemo(() => lastDone(days, today), [days, today]);
  const groups = useMemo(() => trainedGroups(days, today, (id) => exerciseById(id)?.group, rankedGroups), [days, today]);
  const candidates = useMemo(
    () => exercisesIn(groups).map((exercise) => ({ id: exercise.id, group: exercise.group, equipment: exercise.equipment, rank: listOrder(exercise.id) })),
    [groups]
  );
  if (!hasLogs(days) || groups.length === 0) return null;
  const ideas = freshIdeas(candidates, last, groups, equipment, seed);
  const canShuffle = freshPool(candidates, last, groups, equipment).length > ideas.length;
  const open = (id: string) => {
    setSession({ openedExercise: id });
    goTo(screens.workout.path);
  };
  return (
    <View style={styles.card} testID="fresh-ideas">
      <View style={styles.headRow}>
        <View style={styles.head}>
          <Text accessibilityRole="header" style={styles.title}>
            Fresh ideas
          </Text>
          <Text style={type.small}>Never tried, or not done in {freshAfterDays} days, from the muscle groups you train.</Text>
        </View>
        {canShuffle ? (
          <Button
            label="Shuffle"
            variant="secondary"
            testID="fresh-ideas-shuffle"
            style={styles.shuffle}
            onPress={() => setSeed(seed + 1)}
          />
        ) : null}
      </View>
      <Dropdown label="Equipment" testID="fresh-ideas-equipment" options={equipmentOptions} value={equipment} onChange={setEquipmentFilter} />
      {ideas.length === 0 ? (
        <Text style={styles.none} accessibilityLiveRegion="polite" testID="fresh-ideas-none">
          Nothing new with this equipment. Try All equipment.
        </Text>
      ) : (
        <View accessibilityLiveRegion="polite" testID="fresh-ideas-list">
          {ideas.map((idea, index) => {
            const exercise = exerciseById(idea.id);
            const name = exercise?.name ?? idea.id;
            const line = `${idea.group} · ${equipmentNames[idea.equipment]}`;
            return (
              <Pressable
                key={idea.id}
                accessibilityRole="button"
                accessibilityLabel={`${name}. ${line}. ${ideaLine(idea.days)}. Open its Exercise page`}
                testID={`fresh-idea-${idea.id}`}
                onPress={() => open(idea.id)}
                style={({ pressed }) => [styles.row, index > 0 && styles.rowLine, pressed && styles.pressed]}>
                <View style={styles.words}>
                  <Text style={styles.name} numberOfLines={2}>
                    {name}
                  </Text>
                  <Text style={type.small} numberOfLines={1}>
                    {line}
                  </Text>
                </View>
                <Text style={styles.when} numberOfLines={2} testID={`fresh-idea-${idea.id}-when`}>
                  {ideaLine(idea.days)}
                </Text>
                <ForwardIcon />
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { ...cardStyle, gap: spacing.sm },
  headRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  head: { flex: 1, minWidth: 0, gap: 2 },
  title: { fontFamily: fonts.bodyBold, fontSize: 18, color: colors.text },
  shuffle: { minWidth: 96, minHeight: touchTarget, paddingHorizontal: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: touchTarget + 16, paddingVertical: spacing.sm },
  rowLine: { borderTopWidth: 1, borderTopColor: colors.line },
  pressed: { opacity: 0.7 },
  words: { flex: 1, minWidth: 0, gap: 2 },
  name: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.text },
  when: { maxWidth: 110, textAlign: 'right', fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.accent },
  none: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.textMuted, paddingVertical: spacing.sm },
});
