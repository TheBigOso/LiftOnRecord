/**
 * Screen 3, Home (GYM-05, GYM-272, GYM-280, GYM-254), as Ryan set it again on 2026-12-14 (GYM-302 to GYM-306).
 * GYM-302: the muscle group picker is off Home (the picker itself stays in src/home/muscle-groups.tsx for the
 * Muscle group page and Pick exercises). Its Next bar, the first workout steps and Not trained lately went with it,
 * because each of them only worked through the picker.
 *
 * GYM-97 (Ryan, 2026-12-19): Home has a Start workout button again, at the top under the week calendar. Ryan said
 * his loop twice in the same words: "logging in then going to home pressing start workout and select the muscle
 * group and then workouts." It walks the same three steps as the Start workout button on the Workout screen
 * (src/pick/pick-screen.tsx): the Muscle group page, then Pick exercises, then Your workout. The picker itself is
 * still not on Home; the button only opens the page that holds it.
 * GYM-328 (Ryan, 2026-12-21): that button now says Build a workout. What it does is the same.
 *
 * The Today card stays only as the Resume card: while a workout is in progress, or one from an earlier day was
 * left unfinished, it sits under the calendar with Resume and Stop or Finish (the Resume bar of the frame is
 * hidden on Home because Home has its own Resume, GYM-92). At any other time it is not on Home.
 *
 * GYM-345 and GYM-346 (Ryan, 2026-12-23): the Yesterday and Today cards sit between Stats and Saved workouts, and Home's
 * search box is hidden, not deleted: `homeSearch` in src/slim/slim-loop.ts brings it back. Pick exercises keeps its own.
 */

import { router, useFocusEffect, useLocalSearchParams, usePathname } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { spacing } from '@/constants/theme';
import { BannerAd } from '@/home/banner-ad';
import { DaySheet } from '@/home/day-sheet';
import { RecentWorkouts } from '@/home/exercise-lists';
import { FreshIdeasCard } from '@/home/fresh-ideas-card';
import { LeaderboardGlance, StatsGlance } from '@/home/glance';
import { ProEndsCard } from '@/home/pro-ends-card';
import { SearchBox } from '@/home/search-box';
import { SavedOnHome } from '@/home/saved-on-home';
import { TodayCard } from '@/home/today-card';
import { RecentDays, useWeek, WeekStrip } from '@/home/week-strip';
import { homeLayout } from '@/home/home-layout';
import { useScreenSize } from '@/hooks/use-screen-size';
import { useGoTo } from '@/shell/navigate';
import { areaHidden } from '@/slim/slim-loop';
import { setSession } from '@/state/session';
import { screens } from '@/shell/routes';

export default function Screen() {
  const size = useScreenSize();
  // Leaving Home empties the search text the other screens' search box shares. It also clears Home's short
  // message (what a stop saved, Workout settings saved): with the picker gone nothing else would clear it (GYM-302).
  useFocusEffect(
    useCallback(() => () => setSession({ searchText: '', todayMessage: '' }), [])
  );
  // A screen that opens over the tabs (Stats, Workout history) does not take Home's focus away, so the message is
  // also cleared as soon as the address is another screen's.
  const pathname = usePathname();
  useEffect(() => {
    if (pathname !== screens.home.path) setSession({ todayMessage: '' });
  }, [pathname]);
  const [width, setWidth] = useState(0);
  // Saved workouts in the Menu and on the page after Finish open Home scrolled to them (GYM-362). The part then leaves
  // the address, so the same line works again.
  const { part } = useLocalSearchParams<{ part?: string }>();
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const [listsTop, setListsTop] = useState(0);
  useEffect(() => {
    if (part !== 'saved' || listsTop === 0) return;
    scroller.current?.scrollTo({ y: listsTop, animated: false });
    router.setParams({ part: undefined });
  }, [part, listsTop]);
  const wide = size !== 'phone';
  const { twoColumns } = homeLayout(size, width);
  const week = useWeek();

  // Build a workout (Ryan, 2026-12-19, GYM-97; renamed from Start workout in GYM-328): the Muscle group page, then
  // Pick exercises, the same steps the Workout screen's own Start workout walks (src/pick/pick-screen.tsx).
  //
  // One difference, on purpose: that button also sets `startWorkoutFlow`, which gives the Muscle group page a
  // "Back to Workout" chip returning to the Workout screen (GYM-309). Started from Home, that chip would send the
  // person to a screen they were never on, so Home clears the flag instead. The Muscle group page then behaves as
  // it does from the bottom bar's own Muscle group button: no back chip, and Home one tap away on the bar.
  const goTo = useGoTo();
  const startWorkout = () => {
    setSession({ startWorkoutFlow: false });
    goTo(screens.muscleGroup.path);
  };

  // GYM-303 (Ryan, 2026-12-14): the day section under the calendar is gone (the day name, "No workout yet" and
  // the row of muscle groups). The planned days data and its code stay in useWeek. GYM-306: a tapped day opens
  // in a sheet over Home (DaySheet below), so the calendar keeps its place and look.
  const top = <WeekStrip week={week} />;
  // GYM-304 (Ryan, 2026-12-14): right under the calendar a small Stats block, then a small Leaderboards block.
  // Side by side from 640 wide, one under the other on a phone. Stats replaces the Last session glance.
  // GYM-314 (Ryan, 2026-12-19, "no leaderboard"): the Leaderboards block is off, so Stats takes the whole width
  // and no empty column is left. Nothing is deleted: one line in src/slim/slim-loop.ts brings the block back
  // beside Stats exactly as GYM-304 built it.
  const leaderboardOff = areaHidden('leaderboard');
  const glances = leaderboardOff ? (
    <View style={styles.section} testID="home-glances">
      <StatsGlance />
    </View>
  ) : (
    <View style={twoColumns ? styles.row : styles.section} testID="home-glances">
      <View style={twoColumns ? styles.part : undefined}>
        <StatsGlance />
      </View>
      <View style={twoColumns ? styles.part : undefined}>
        <LeaderboardGlance />
      </View>
    </View>
  );
  // GYM-328 (Ryan, 2026-12-21): Saved workouts, then Recent workouts, and no Favorites. Both always show, each with
  // its own empty line, so the order never changes from person to person. Side by side on a tablet and a computer,
  // one column on a phone. Stars still work; starred exercises are found in Pick exercises and the search.
  const lists = (
    <View style={twoColumns ? styles.row : styles.section} testID="home-lists" onLayout={(event) => setListsTop(event.nativeEvent.layout.y)}>
      <View style={twoColumns ? styles.part : undefined}><SavedOnHome /></View>
      <View style={twoColumns ? styles.part : undefined}><RecentWorkouts onOpenDay={week.show} /></View>
    </View>
  );

  // The order, top to bottom: week calendar, Build a workout, small Stats, small Leaderboards, Yesterday and Today,
  // Saved workouts, Recent workouts, Fresh ideas (GYM-908). The Resume card only shows while there is a workout to resume. The banner ad
  // (Free plan only) and the Pro ends card (a cancelled Pro's last 14 days) are notices about the plan, so they come
  // after everything.
  const body = (
    <>
      {top}
      <Button label="Build a workout" variant="primary" testID="home-start-workout" onPress={startWorkout} />
      <TodayCard wide={twoColumns} resumeOnly />
      {glances}
      <RecentDays week={week} />
      {lists}
      <FreshIdeasCard />
      <BannerAd />
      <ProEndsCard />
    </>
  );

  return (
    <View
      style={styles.root}
      testID={`screen-${screens.home.number}`}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      <ScrollView ref={scroller} contentContainerStyle={[styles.body, wide && styles.bodyWide]}>
        <View style={styles.stack}>
          {size === 'phone' && !areaHidden('homeSearch') ? <SearchBox /> : null}
          {body}
        </View>
      </ScrollView>
      {/* GYM-306: the day tapped on the calendar, in a sheet over Home. */}
      <DaySheet week={week} />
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
  part: { flex: 1, minWidth: 0 },
});
