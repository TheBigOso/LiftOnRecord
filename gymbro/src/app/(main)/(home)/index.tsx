/**
 * Screen 3, Home (GYM-05, GYM-280, GYM-254).
 * GYM-280 (Ryan, 2026-12-11) sets the order: the week calendar (with the last two days under it), the muscle groups,
 * then the picked day's workout ("Friday, December 11 · Shoulders, Chest"), then the Today card, favorites and
 * recents. The search box sits above everything on a phone (in the top bar on tablet and computer).
 *
 * GYM-254 works inside that order: the Today card carries the one main action (Start workout, or Resume and Stop
 * workout, GYM-92), sections are spaced by one bigger step so each reads as its own block, the banner ad comes after
 * the Today card, then Not trained lately (GYM-906) and Fresh ideas (GYM-908), Favorites, Recent workouts and Saved workouts, then the small
 * Last session glance and the Pro ends card. A brand new person (no history) gets the first workout card in place of
 * the empty Recent list.
 *
 * Wider screens use the width (GYM-254): from 640 wide the Today card puts its buttons beside its words, the tiles
 * take more columns and the lists sit in two columns; from 1100 wide the Today card sits beside the calendar, tiles
 * and day, and Favorites, Recent workouts and the rest share one row under them.
 */

import { useFocusEffect } from 'expo-router';
import { useCallback, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { spacing } from '@/constants/theme';
import { MuscleGroups } from '@/home/muscle-groups';
import { BannerAd } from '@/home/banner-ad';
import { Favorites, RecentWorkouts, SavedOnHome } from '@/home/exercise-lists';
import { LastSession } from '@/home/last-session';
import { NextBar } from '@/home/next-bar';
import { NotTrainedCard } from '@/home/not-trained-card';
import { FreshIdeasCard } from '@/home/fresh-ideas-card';
import { ProEndsCard } from '@/home/pro-ends-card';
import { SearchBox } from '@/home/search-box';
import { TodayCard } from '@/home/today-card';
import { WelcomeCard } from '@/home/welcome-card';
import { PickedDay, useWeek, WeekStrip } from '@/home/week-strip';
import { hasSavedWorkouts, homeLayout, homeSections } from '@/home/home-layout';
import { useSaved } from '@/pick/saved/saved-store';
import { useScreenSize } from '@/hooks/use-screen-size';
import { setSession, useSession } from '@/state/session';
import { screens } from '@/shell/routes';

/** Room under the content for the Next bar that floats over the bottom of Home. */
const nextBarRoom = 192;
/** The right column beside the calendar and tiles on a computer. */
const sideWidth = 400;

export default function Screen() {
  const size = useScreenSize();
  const session = useSession();
  const saved = useSaved();
  // Leaving Home empties the search box, so coming back shows the normal Home.
  useFocusEffect(
    useCallback(() => () => setSession({ searchText: '' }), [])
  );
  const [width, setWidth] = useState(0);
  const wide = size !== 'phone';
  const { twoColumns, besideTiles, tileColumns } = homeLayout(size, width);
  const week = useWeek();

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
      <MuscleGroups maxColumns={tileColumns} />
      <PickedDay week={week} />
    </>
  );
  const recent = isNew ? <WelcomeCard /> : <RecentWorkouts />;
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
            <TodayCard />
            <BannerAd />
            <NotTrainedCard />
            <FreshIdeasCard />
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
        <TodayCard wide />
        <BannerAd />
        <NotTrainedCard />
        <FreshIdeasCard />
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
        <TodayCard wide />
        <BannerAd />
        <NotTrainedCard />
        <FreshIdeasCard />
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
        <TodayCard />
        <BannerAd />
        <NotTrainedCard />
        <FreshIdeasCard />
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
      <ScrollView contentContainerStyle={[styles.body, wide && styles.bodyWide]}>
        <View style={styles.stack}>
          {size === 'phone' ? <SearchBox /> : null}
          {body}
        </View>
      </ScrollView>
      <View style={[styles.barSlot, wide && styles.barSlotWide]} pointerEvents="box-none">
        {/* While something is typed in the search box, its results use the space the bar takes. */}
        {session.searchText.trim() === '' ? <NextBar /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { padding: spacing.lg, paddingBottom: nextBarRoom },
  bodyWide: { padding: spacing.xl, paddingBottom: nextBarRoom },
  // Sections are spaced by one step (32); things inside a section by smaller ones.
  stack: { gap: spacing.xxl },
  section: { gap: spacing.xxl },
  row: { flexDirection: 'row', gap: spacing.xl, alignItems: 'flex-start' },
  main: { flex: 1, minWidth: 0 },
  side: { width: sideWidth, flexShrink: 0 },
  half: { flex: 1, minWidth: 0, gap: spacing.xxl },
  third: { flex: 1, minWidth: 0, gap: spacing.xl },
  barSlot: { position: 'absolute', left: spacing.lg, right: spacing.lg, bottom: spacing.lg },
  barSlotWide: { left: spacing.xl, right: spacing.xl, bottom: spacing.xl },
});
