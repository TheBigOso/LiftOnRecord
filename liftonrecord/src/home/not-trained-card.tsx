/**
 * Not trained lately (GYM-906, #906), on Home under the muscle groups and on Stats. The seven everyday groups ranked
 * by days since each was last trained ("Back · 9 days"), from the same finished workouts as the week strip, counted
 * in the person's own time zone. The three longest gaps show first, with Show all 7. A gap of a week or more, or a
 * group never trained, is orange. Tapping a group opens Pick exercises on the exercise list with that group added
 * to today's picks. The card hides until there is a finished workout.
 */

import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { startListOver } from '@/pick/list-place';
import { useGoTo } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { setSession, useSession } from '@/state/session';

import { cardStyle, ForwardIcon, useWorkoutDays } from './day-workouts';
import { gapText, hasLogs, isDue, notTrained } from './not-trained';

const firstShown = 3;

export function NotTrainedCard() {
  const { today, days } = useWorkoutDays();
  const session = useSession();
  const goTo = useGoTo();
  const [all, setAll] = useState(false);
  if (!hasLogs(days)) return null;
  const gaps = notTrained(days, today);
  const shown = all ? gaps : gaps.slice(0, firstShown);
  const open = (group: string) => {
    const selectedGroups = session.selectedGroups.includes(group) ? session.selectedGroups : [...session.selectedGroups, group];
    setSession({ selectedGroups, pickStep: 'exercises' });
    // It asks for this muscle group's exercises, so an older search must not hide them (GYM-481).
    startListOver();
    goTo(screens.pickExercises.path);
  };
  return (
    <View style={styles.card} testID="not-trained">
      <View style={styles.head}>
        <Text accessibilityRole="header" style={styles.title}>
          Not trained lately
        </Text>
        <Text style={type.small}>Days since each muscle group was last trained.</Text>
      </View>
      <View>
        {shown.map((gap, index) => {
          const due = isDue(gap.days);
          return (
            <Pressable
              key={gap.group}
              accessibilityRole="button"
              accessibilityLabel={`${gap.group}, ${gap.days === null ? 'not trained yet' : gap.days === 0 ? 'trained today' : `${gapText(gap.days)} ago`}. Open its exercises`}
              testID={`not-trained-${gap.group.toLowerCase()}`}
              onPress={() => open(gap.group)}
              style={({ pressed }) => [styles.row, index > 0 && styles.rowLine, pressed && styles.pressed]}>
              <Text style={styles.group} numberOfLines={1}>
                {gap.group}
              </Text>
              <Text style={[styles.gap, due && styles.due]} numberOfLines={1} testID={`not-trained-${gap.group.toLowerCase()}-days`}>
                {gapText(gap.days)}
              </Text>
              <ForwardIcon />
            </Pressable>
          );
        })}
      </View>
      {gaps.length > firstShown ? (
        <Pressable
          accessibilityRole="button"
          // The words are on screen; a screen reader needs the label too (GYM-906, GYM-279 validation, defect 2).
          accessibilityLabel={all ? 'Show fewer muscle groups' : `Show all ${gaps.length} muscle groups`}
          accessibilityState={{ expanded: all }}
          testID="not-trained-more"
          onPress={() => setAll(!all)}
          style={({ pressed }) => [styles.more, pressed && styles.pressed]}>
          <Text style={styles.moreText}>{all ? 'Show fewer' : `Show all ${gaps.length}`}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { ...cardStyle, gap: spacing.sm },
  head: { gap: 2 },
  title: { fontFamily: fonts.bodyBold, fontSize: 18, color: colors.text },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: touchTarget + 4, paddingVertical: spacing.xs },
  rowLine: { borderTopWidth: 1, borderTopColor: colors.line },
  pressed: { opacity: 0.7 },
  group: { flex: 1, minWidth: 0, fontFamily: fonts.bodyBold, fontSize: 16, color: colors.text },
  gap: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.textMuted },
  due: { color: colors.accent },
  more: { minHeight: touchTarget, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  moreText: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.accent },
});
