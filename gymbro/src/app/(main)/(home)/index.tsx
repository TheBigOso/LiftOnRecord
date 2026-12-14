/**
 * Screen 3, Home (GYM-05, GYM-272, GYM-280, GYM-254), as Ryan set it again on 2026-12-14 (GYM-302 to GYM-306).
 * GYM-302: the muscle group picker is off Home (the picker itself stays in src/home/muscle-groups.tsx for the
 * Muscle group page and Pick exercises). Its Next bar, the first workout steps and Not trained lately went with it,
 * because each of them only worked through the picker. Home has no Start workout button: starting by muscle group
 * lives on the bottom bar's Muscle group button.
 *
 * The Today card stays only as the Resume card: while a workout is in progress, or one from an earlier day was
 * left unfinished, it sits under the calendar with Resume and Stop or Finish (the Resume bar of the frame is
 * hidden on Home because Home has its own Resume, GYM-92). At any other time it is not on Home.
 *
 * The search box sits above everything on a phone (in the top bar on tablet and computer).
 */

import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';

import { spacing } from '@/constants/theme';
import { BannerAd } from '@/home/banner-ad';
import { Favorites, RecentWorkouts, SavedOnHome } from '@/home/exercise-lists';
import { LastSession } from '@/home/last-session';
import { ProEndsCard } from '@/home/pro-ends-card';
import { SearchBox } from '@/home/search-box';
import { TodayCard } from '@/home/today-card';
import { PickedDay, useWeek, WeekStrip } from '@/home/week-strip';
import { hasSavedWorkouts, homeLayout, homeSections } from '@/home/home-layout';
import { useSaved } from '@/pick/saved/saved-store';
import { useScreenSize } from '@/hooks/use-screen-size';
import { setSession, useSession } from '@/state/session';
import { screens } from '@/shell/routes';

/** A little air over the day's card when Home scrolls to it, so its heading is not against the top edge. */
const scrollGap = 12;
/** The right column beside the calendar and tiles on a computer. */
const sideWidth = 400;

export default function Screen() {
  const size = useScreenSize();
  const session = useSession();
  const saved = useSaved();
  // Leaving Home empties the search box, so coming back shows the normal Home. It also clears Home's short
  // message (what a stop saved, Workout settings saved): with the picker gone nothing else would clear it (GYM-302).
  useFocusEffect(
    useCallback(() => () => setSession({ searchText: '', todayMessage: '' }), [])
  );
  const [width, setWidth] = useState(0);
  const wide = size !== 'phone';
  const { twoColumns, besideTiles } = homeLayout(size, width);
  const week = useWeek();

  // Ryan's order puts the day's card under the nine muscle group tiles, so on a phone it sits well below the fold:
  // tapping a day or one of the last two days changed a card nobody could see. Home now brings that card into view
  // whenever a tap picks a day (GYM-280 fix). The order itself is unchanged. On tablet and computer the card is
  // already on screen, so nothing scrolls there.
  const scroller = useRef<ScrollViewInstance>(null);
  const dayTop = useRef(0);
  useEffect(() => {
    if (week.picks === 0 || size !== 'phone') return;
    scroller.current?.scrollTo({ y: Math.max(0, dayTop.current - scrollGap), animated: true });
  }, [week.picks, size]);

  // A brand new person: no history, so no recent workouts, no last session and (usually) nothing starred or saved.
  const { isNew, showFavorites, showSaved } = homeSections(
    session.history.length,
    session.starredExercises.length,
    hasSavedWorkouts(saved)
  );

  // Ryan's order (GYM-280): calendar with the last two days, muscle groups, then the picked day's workout.
  const top = (
    <>
      <WeekStrip week={week} />
      <View
        testID="picked-day-slot"
        onLayout={(event) => {
          // Where the card sits inside the scroll, so a tap can scroll straight to it: its place in the stack plus
          // the padding the stack starts at.
          dayTop.current = event.nativeEvent.layout.y + spacing.lg;
        }}>
        <PickedDay week={week} />
      </View>
    </>
  );
  const recent = <RecentWorkouts />;
  const saves = showSaved ? <SavedOnHome /> : null;
  const favorites = showFavorites ? <Favorites /> : null;
  const glance = (
    <>
      <LastSession />
      <ProEndsCard />
    </>
  );

  let body: ReactNode;
  if (besideTiles) {
    body = (
      <>
        <View style={styles.row}>
          <View style={[styles.main, styles.section]}>{top}</View>
          <View style={[styles.side, styles.section]}>
            <TodayCard resumeOnly />
            <BannerAd />
          </View>
        </View>
        <View style={styles.row}>
          {favorites ? <View style={styles.third}>{favorites}</View> : null}
          <View style={styles.third}>{recent}</View>
          <View style={styles.third}>
            {saves}
            {glance}
          </View>
        </View>
      </>
    );
  } else if (twoColumns && isNew) {
    // A new person: the first workout card takes the full width, so no half-empty row.
    body = (
      <>
        {top}
        <TodayCard wide resumeOnly />
        <BannerAd />
        {favorites}
        {recent}
        {saves}
        {glance}
      </>
    );
  } else if (twoColumns) {
    body = (
      <>
        {top}
        <TodayCard wide resumeOnly />
        <BannerAd />
        <View style={styles.row}>
          <View style={styles.half}>
            {favorites ?? recent}
            {saves}
          </View>
          <View style={styles.half}>
            {favorites ? recent : null}
            {glance}
          </View>
        </View>
      </>
    );
  } else {
    body = (
      <>
        {top}
        <TodayCard resumeOnly />
        <BannerAd />
        {favorites}
        {recent}
        {saves}
        {glance}
      </>
    );
  }

  return (
    <View
      style={styles.root}
      testID={`screen-${screens.home.number}`}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <ScrollView ref={scroller} contentContainerStyle={[styles.body, wide && styles.bodyWide]}>
        <View style={styles.stack}>
          {size === 'phone' ? <SearchBox /> : null}
          {body}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { padding: spacing.lg, paddingBottom: spacing.xxl },
  bodyWide: { padding: spacing.xl, paddingBottom: spacing.xxl },
  // Sections are spaced by one step (32); things inside a section by smaller ones.
  stack: { gap: spacing.xxl },
  section: { gap: spacing.xxl },
  row: { flexDirection: 'row', gap: spacing.xl, alignItems: 'flex-start' },
  main: { flex: 1, minWidth: 0 },
  side: { width: sideWidth, flexShrink: 0 },
  half: { flex: 1, minWidth: 0, gap: spacing.xxl },
  third: { flex: 1, minWidth: 0, gap: spacing.xl },
});
