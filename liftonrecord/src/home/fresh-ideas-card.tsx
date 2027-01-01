/**
 * Fresh ideas, the last thing on Home (Ryan, 2027-01-01, GYM-908): five exercises from the muscle groups the
 * person trains that they have never tried or not done in 30 days or more, worked out on the phone from their own workouts. The longest gap
 * leads, then never tried ones, most common first. Shuffle draws another five, and Equipment narrows them. Tapping an
 * idea opens its Exercise page, with Add it to today's workout. The card hides until there is a finished workout.
 */

import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { colors, fonts, spacing, touchTarget, type } from '@/constants/theme';
import { Dropdown } from '@/pick/dropdown';
import { equipmentOptions } from '@/pick/equipment';
import { Picture } from '@/pick/exercise-row';
import { exerciseById, exercisesIn, kindLine } from '@/pick/library';
import { order } from '@/pick/order';
import { useGoTo } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { setSession } from '@/state/session';

import { cardStyle, ForwardIcon, useWorkoutDays } from './day-workouts';
import { anyEquipment, freshAfterDays, freshIdeas, freshPool, ideaLine, lastDone, trainedGroups } from './fresh-ideas';
import { rankedGroups } from './not-trained';

/** Kept while the app is open, so leaving Home does not undo the choice. */
let chosenEquipment = anyEquipment;

export function FreshIdeasCard() {
  const { today, days } = useWorkoutDays();
  const goTo = useGoTo();
  const [equipment, setEquipment] = useState(chosenEquipment);
  const [seed, setSeed] = useState(0);
  const last = useMemo(() => lastDone(days, today), [days, today]);
  const groups = useMemo(() => trainedGroups(days, today, (id) => exerciseById(id)?.group, rankedGroups), [days, today]);
  const candidates = useMemo(() => exercisesIn(groups).map(({ id, group, uses }) => ({ id, group, uses, rank: order(id) })), [groups]);
  const pool = useMemo(() => freshPool(candidates, last, groups, equipment), [candidates, last, groups, equipment]);
  if (groups.length === 0) return null;
  const ideas = freshIdeas(pool, seed);
  const choose = (next: string) => {
    chosenEquipment = next;
    setEquipment(next);
    setSeed(0);
  };
  const open = (id: string) => {
    setSession({ openedExercise: id });
    goTo(screens.workout.path);
  };
  return (
    <View style={styles.card} testID="fresh-ideas">
      <View style={styles.headRow}>
        <View style={styles.head}>
          <Text accessibilityRole="header" style={type.heading}>
            Fresh ideas
          </Text>
          <Text style={type.small}>Never tried, or not done in {freshAfterDays} days, from the muscle groups you train.</Text>
        </View>
        {pool.length > ideas.length ? (
          <Button label="Shuffle" variant="secondary" testID="fresh-ideas-shuffle" style={styles.shuffle} onPress={() => setSeed(seed + 1)} />
        ) : null}
      </View>
      <Dropdown label="Equipment" testID="fresh-ideas-equipment" options={equipmentOptions} value={equipment} onChange={choose} />
      {ideas.length === 0 ? (
        <Text style={styles.none} accessibilityLiveRegion="polite" testID="fresh-ideas-none">
          Nothing new with this equipment.
        </Text>
      ) : (
        <View testID="fresh-ideas-list">
          {ideas.map((idea, index) => {
            const exercise = exerciseById(idea.id);
            if (!exercise) return null;
            const line = kindLine(exercise);
            const when = ideaLine(idea.days);
            return (
              <Pressable
                key={idea.id}
                accessibilityRole="button"
                accessibilityLabel={`${exercise.name}. ${line}. ${when}. Opens its page`}
                testID={`fresh-idea-${idea.id}`}
                onPress={() => open(idea.id)}
                style={({ pressed }) => [styles.row, index > 0 && styles.rowLine, pressed && styles.pressed]}>
                <Picture id={idea.id} side={52} />
                <View style={styles.words}>
                  <Text style={styles.name} numberOfLines={2}>
                    {exercise.name}
                  </Text>
                  <Text style={type.small} numberOfLines={1}>
                    {line}
                  </Text>
                  <Text style={styles.when} numberOfLines={1} testID={`fresh-idea-${idea.id}-when`}>
                    {when}
                  </Text>
                </View>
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
  shuffle: { minWidth: 96, minHeight: touchTarget, paddingHorizontal: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: touchTarget + 16, paddingVertical: spacing.sm },
  rowLine: { borderTopWidth: 1, borderTopColor: colors.line },
  pressed: { opacity: 0.7 },
  words: { flex: 1, minWidth: 0, gap: 2 },
  name: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.text },
  when: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.accent },
  none: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.textMuted, paddingVertical: spacing.sm },
});
