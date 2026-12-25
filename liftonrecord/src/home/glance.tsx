/**
 * The small Stats block and the small Leaderboards block on Home, right under the week calendar
 * (GYM-304, Ryan, 2026-12-14: "stats goes first and then leaderboards", "a small condensed version").
 * Each block is one button: tapping it opens the full Stats or Leaderboard screen.
 *
 * Nothing here is new data. Stats adds up the same finished workouts as the Stats screen (allWorkouts and
 * totalStats, or the server's total in a server build) over the last 7 days. Leaderboards reads the same ranking
 * the Leaderboard screen shows (useRanking with the choices that screen is on: friends, all exercises and the last
 * 90 days when it first opens) and shows the person's own rank and the top three.
 * On the Free plan both blocks say they are part of Pro and show no numbers, as the full screens do (GYM-94).
 */

import { type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, spacing, touchTarget, type } from '@/constants/theme';
import { exerciseName, formatNumber, ranges } from '@/leaderboard/data';
import { useLeaderboard, useMyPrivacy, useRanking } from '@/leaderboard/store';
import { useGoTo } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { useSession } from '@/state/session';
import { useTodayWorkout } from '@/state/today-workout';
import { allWorkouts, inRange, numberText, totalStats, weightText } from '@/stats/data';
import { useLiveTotal } from '@/stats/store';

import { todayKey } from './calendar';
import { cardStyle, ForwardIcon } from './day-workouts';
import { leaderGlance, leaderGlanceTop, movedForUnits, statsGlanceDays } from './home-layout';

/** The frame both blocks share: a card that is one button, with its name, a short note and an arrow. */
function GlanceCard({
  title,
  note,
  label,
  testID,
  onPress,
  children,
}: {
  title: string;
  note: string;
  /** What a screen reader says for the whole block. */
  label: string;
  testID: string;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.head}>
        <Text style={[type.heading, styles.title]}>{title}</Text>
        <ForwardIcon />
      </View>
      {/* On its own line, so a long exercise name is never cut on a phone. */}
      <Text style={type.small} numberOfLines={2} testID={`${testID}-note`}>
        {note}
      </Text>
      {children}
    </Pressable>
  );
}

export function StatsGlance() {
  const session = useSession();
  const today = useTodayWorkout();
  const goTo = useGoTo();
  const units = today.units;
  const isPro = session.plan === 'pro';
  const workouts = allWorkouts(today.finished, session.history, units);
  const range = inRange(workouts, 0, statsGlanceDays);
  // Server build: the same total the Stats screen asks for; null keeps the numbers added up on the device.
  const live = useLiveTotal(
    isPro && workouts.length > 0
      ? { today: todayKey(), days: statsGlanceDays, unit: units, version: `${today.finished.length}/${session.history.length}` }
      : null
  );
  const total = live ?? totalStats(range);
  const note = `Last ${statsGlanceDays} days`;
  const open = () => goTo(screens.stats.path);

  if (!isPro) {
    return (
      <GlanceCard title="Stats" note="Pro" label="Stats are part of Pro. Open Stats" testID="home-stats" onPress={open}>
        <Text style={type.small} testID="home-stats-locked">
          Stats are part of Pro.
        </Text>
      </GlanceCard>
    );
  }
  if (workouts.length === 0) {
    return (
      <GlanceCard title="Stats" note={note} label="Stats. No workouts yet. Open Stats" testID="home-stats" onPress={open}>
        <Text style={type.small} testID="home-stats-empty">
          No workouts yet. Finish your first workout to see your numbers here.
        </Text>
      </GlanceCard>
    );
  }
  const tiles = [
    { key: 'workouts', label: 'Workouts', value: numberText(total.workouts) },
    { key: 'moved', label: 'Weight moved', value: weightText(total.moved, units) },
    { key: 'sets', label: 'Sets done', value: numberText(total.sets) },
  ];
  return (
    <GlanceCard
      title="Stats"
      note={note}
      label={`Stats, last ${statsGlanceDays} days. ${tiles.map((tile) => `${tile.label}: ${tile.value}`).join('. ')}. Open Stats`}
      testID="home-stats"
      onPress={open}>
      <View style={styles.tiles}>
        {tiles.map((tile) => (
          <View key={tile.key} style={[styles.tile, tile.key === 'moved' && styles.tileWide]}>
            <Text style={type.label} numberOfLines={1}>
              {tile.label}
            </Text>
            <Text style={styles.value} numberOfLines={1} testID={`home-stats-${tile.key}`}>
              {tile.value}
            </Text>
          </View>
        ))}
      </View>
    </GlanceCard>
  );
}

export function LeaderboardGlance() {
  const session = useSession();
  const { units } = useTodayWorkout();
  const state = useLeaderboard();
  const privacy = useMyPrivacy();
  const goTo = useGoTo();
  const isPro = session.plan === 'pro';
  // The same call as the Leaderboard screen: stand-in ranks with the switch off, the server's answer with it on.
  const ranking = useRanking(state, privacy, session.profileName, session.plan);
  const open = () => goTo(screens.leaderboard.path);

  if (!isPro) {
    return (
      <GlanceCard title="Leaderboards" note="Pro" label="The Leaderboard is part of Pro. Open the Leaderboard" testID="home-leaderboard" onPress={open}>
        <Text style={type.small} testID="home-leaderboard-locked">
          The Leaderboard is part of Pro.
        </Text>
      </GlanceCard>
    );
  }

  const who = state.scope === 'friends' ? 'Friends' : 'World';
  const note = `${who} · ${exerciseName(state.exercise)} · ${ranges[state.rangeIndex]?.label ?? '90 days'}`;
  const { mine, top, count } = leaderGlance(ranking.rows);
  const mineText = mine ? `You are number ${mine.rank} of ${count}` : count > 0 ? 'You are not on this board yet' : 'No one is on this board yet';
  const spoken = top.map((row) => `${row.rank}, ${row.name}${row.isMe ? ', you' : ''}, ${formatNumber(movedForUnits(row.moved, units))} ${units}`).join('. ');
  return (
    <GlanceCard
      title="Leaderboards"
      note={note}
      label={`Leaderboards, ${note}. ${mineText}.${spoken ? ` Top ${top.length}: ${spoken}.` : ''} Open the Leaderboard`}
      testID="home-leaderboard"
      onPress={open}>
      <Text style={mine ? styles.mine : type.small} testID="home-leaderboard-mine">
        {mineText}
      </Text>
      {top.length > 0 ? (
        <View>
          {top.map((row, index) => (
            <View key={row.id} style={[styles.row, index > 0 && styles.rowLine]} testID={`home-leaderboard-row-${index}`}>
              <Text style={[styles.rank, row.isMe && styles.accent]}>{row.rank}</Text>
              <Text style={styles.name} numberOfLines={1}>
                {row.name}
                {row.isMe ? ' (you)' : ''}
              </Text>
              <Text style={styles.moved} numberOfLines={1}>
                {formatNumber(movedForUnits(row.moved, units))} {units}
              </Text>
            </View>
          ))}
        </View>
      ) : (
        <Text style={type.small} testID="home-leaderboard-empty">
          Ranks show here once someone lifts in this time range.
        </Text>
      )}
      {top.length === leaderGlanceTop && count > leaderGlanceTop ? (
        <Text style={type.small} testID="home-leaderboard-more">
          Top {leaderGlanceTop} of {count} by weight moved.
        </Text>
      ) : null}
    </GlanceCard>
  );
}

const styles = StyleSheet.create({
  card: { ...cardStyle, gap: spacing.sm, minHeight: touchTarget },
  pressed: { opacity: 0.7 },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { flex: 1, minWidth: 0 },
  // Three plain columns, no boxes: the block stays small, and weight moved (the long number) gets twice the room.
  tiles: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.xs },
  tile: { flex: 1, minWidth: 0, gap: 2 },
  tileWide: { flex: 2 },
  value: { fontFamily: fonts.displayBold, fontSize: 24, color: colors.text },
  mine: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.text },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 36 },
  rowLine: { borderTopWidth: 1, borderTopColor: colors.line },
  rank: { width: 24, fontFamily: fonts.displayBold, fontSize: 21, color: colors.text },
  accent: { color: colors.accent },
  name: { flex: 1, minWidth: 0, fontFamily: fonts.bodySemiBold, fontSize: 16, color: colors.text },
  moved: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.textMuted },
});
