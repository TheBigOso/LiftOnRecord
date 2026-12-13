/**
 * The Last session card on Home (GYM-121, GYM-05, GYM-94, GYM-10).
 * Pro: the last finished workout's numbers and the change from last time, with See stats.
 * Free: a locked card in the same place with no numbers and a Go Pro button.
 * A new person with no history sees nothing here; Home shows its first workout card instead (GYM-254).
 * It is Home's small stats glance, last on the page, so its heading is a step smaller than the sections above
 * and its Go Pro is a plain button: Home keeps one orange main button at the top (GYM-254).
 */

import { StyleSheet, Text, View } from 'react-native';

import { Button, TextLink } from '@/components/button';
import { colors, radius, spacing, type } from '@/constants/theme';
import { useGoTo, useOpenGoPro } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { finishedUnit } from '@/state/remember';
import { useSession } from '@/state/session';
import { useTodayWorkout } from '@/state/today-workout';
import { localDay, phoneLastSession, type LastSessionNumbers } from '@/sync/remember';

import { entryWeight, whenDone, type HistoryEntry } from './history';

type Units = 'lb' | 'kg';

/**
 * The numbers of one workout day: sets, and weight moved (sets times reps times weight) in the person's own unit
 * (Ryan, 2026-12-12: the card always said kilograms). Each weight is converted the way Home's lines are (entryWeight).
 */
function day(entries: HistoryEntry[], daysAgo: number, units: Units) {
  const items = entries.filter((entry) => entry.daysAgo === daysAgo);
  return {
    sets: items.reduce((sum, entry) => sum + entry.sets, 0),
    moved: Math.round(items.reduce((sum, entry) => sum + entry.sets * entry.reps * entryWeight(entry, units), 0) * 10) / 10,
  };
}

export function lastSessionNumbers(history: HistoryEntry[], units: Units) {
  if (history.length === 0) return null;
  const days = [...new Set(history.map((entry) => entry.daysAgo))].sort((a, b) => a - b);
  const last = day(history, days[0], units);
  const before = days.length > 1 ? day(history, days[1], units) : null;
  return { daysAgo: days[0], ...last, change: before ? Math.round((last.moved - before.moved) * 10) / 10 : null };
}

const serverBuild = process.env.EXPO_PUBLIC_USE_SERVER === '1';

/**
 * The Last session numbers to show. With the server switch off they come from the workouts finished on this phone
 * (checked sets only, compared with the previous real session), the same numbers as the calendar and Stats; the
 * examples are used only until the first workout is finished. A server build reads its history, as before.
 */
export function useLastSessionNumbers(): LastSessionNumbers | null {
  const session = useSession();
  const today = useTodayWorkout();
  if (!serverBuild) {
    const phone = phoneLastSession(today.finished, finishedUnit, today.units, localDay());
    if (phone) return phone;
  }
  return lastSessionNumbers(session.history, today.units);
}

/** "2,240 kg" or "4,960 lb". */
export function movedText(moved: number, units: Units): string {
  return `${moved.toLocaleString('en-US', { maximumFractionDigits: 1 })} ${units}`;
}

export function LastSession() {
  const session = useSession();
  const goTo = useGoTo();
  const openGoPro = useOpenGoPro();
  const { units } = useTodayWorkout();
  const numbers = useLastSessionNumbers();
  if (!numbers) return null;

  if (session.plan !== 'pro') {
    return (
      <View style={styles.card} testID="last-session-locked">
        <Text accessibilityRole="header" style={type.heading}>
          Last session
        </Text>
        <Text style={type.small}>Go Pro to see the numbers from your last workout and how they changed.</Text>
        <Button label="Go Pro" variant="secondary" testID="last-session-go-pro" onPress={openGoPro} />
      </View>
    );
  }
  return (
    <View style={styles.card} testID="last-session">
      <View style={styles.head}>
        <Text accessibilityRole="header" style={type.heading}>
          Last session
        </Text>
        <TextLink label="See stats" testID="see-stats" onPress={() => goTo(screens.stats.path)} />
      </View>
      <Text style={type.small}>{whenDone(numbers.daysAgo)}</Text>
      <Text style={type.bodyBold} testID="last-session-numbers">
        {numbers.sets === 1 ? '1 set' : `${numbers.sets} sets`}, {movedText(numbers.moved, units)} moved
      </Text>
      {numbers.change !== null ? (
        <Text style={type.small} testID="last-session-change">
          {numbers.change >= 0 ? '+' : '-'}
          {movedText(Math.abs(numbers.change), units)} from last time
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
