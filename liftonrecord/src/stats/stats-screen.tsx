/**
 * Screen 6, Stats (GYM-10, GYM-65, GYM-76, GYM-94, GYM-139 to GYM-146, GYM-202).
 * Shows the first workout finished today, or the last finished one from the history when there is none today.
 * Pro sees the drop-down, the time slider, the tiles, the chart, the table and the score.
 * Opened from Finish (address ?from=finish) it adds Save as a workout and the floating Reopen workout and Done.
 * Records, the note, Share, Where you left off and Not trained lately are hidden there for now (GYM-335 to GYM-339).
 * Free sees the locked card; after Finish, the short summary with the two locked cards.
 * Anyone who has never finished a workout, Free too, sees "No workouts yet" with Start workout (Ryan, 2026-12-07).
 * The finish path (GYM-253): the records the workout set, a name for Save as a workout with a link on to Saved
 * workouts, Share this workout, the count of unfinished sets on the bar at the top, and a "Nothing logged yet" card
 * when no set was checked off. Back from the summary goes Home, because Finish opens the summary on top of Home
 * (openAfterFinish in src/shell/navigate.ts), so it never reopens the workout just finished.
 */

import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { colors, fonts, radius, spacing, type } from '@/constants/theme';
import { timeText } from '@/exercises/timed';
import { Favorites } from '@/home/exercise-lists';
import { useKeyboardOpen } from '@/hooks/use-keyboard-open';
import { useScreenSize } from '@/hooks/use-screen-size';
import { openLeaderboardAfterWorkout } from '@/leaderboard/leaderboard-screen';
import { areaHidden } from '@/slim/slim-loop';
import { open, useGoBack, useGoTo, useOpenGoPro } from '@/shell/navigate';
import { PlaceholderButton } from '@/shell/placeholder';
import { useSaveStatus } from '@/save/saved-loop';
import { savedWorkoutsPath, screens } from '@/shell/routes';
import { getSession, setSession, useSession } from '@/state/session';
import { getTodayWorkout, useTodayWorkout } from '@/state/today-workout';
import { ChangeInFinished } from '@/workout/change-exercise-sheet';
import { ChangeTimes } from '@/workout/change-times-sheet';
import { statsFocusKey } from '@/workout/sheet-rules';
import { clearFinishUndo, getFinishUndo, undoMs } from '@/workout/store';
import { NotTrainedCard } from '@/home/not-trained-card';

import { discardFinished, finishUp, reopenWorkout, renameWorkout, saveAsWorkout, undoFinish } from './actions';
import { BarChart } from './bar-chart';
import {
  DontSaveSheet,
  ExercisesTable,
  FinishUpCard,
  FreeSummary,
  LeftOffCard,
  LockedCard,
  NothingLoggedCard,
  RecordsCard,
  SaveAsWorkout,
  SaveButton,
  ScoreCard,
  SetsTable,
  Tiles,
} from './cards';
import { ChangeDay } from './change-day';
import { nothingLogged, recordsIn, savedWhere, undoBarText, unloggedSets } from './finish';
import { shareFinished } from './share';
import { LineChart } from './line-chart';
import { exerciseLines, timesDone } from './lines';
import { RangeSlider } from './range-slider';
import { ShowFor } from './controls';
import { dayKey } from './adapter';
import { countedWorkouts } from './in-range';
import {
  allWorkouts,
  dateFor,
  compareText,
  exerciseStats,
  lastTime,
  leftOff,
  longDate,
  minutesText,
  numberText,
  rangeStops,
  showForOptions,
  timedExercise,
  timeStats,
  totalStats,
  weightText,
  workoutName,
} from './data';
import { setStats, useBodyWeight, useLiveExercise, useLiveTimes, useLiveTotal, useStats } from './store';

const testBuild = __DEV__ || process.env.EXPO_PUBLIC_TEST_BUILD === '1';

/**
 * `inSheet`: shown in the sheet over a workout (GYM-251). The sheet is narrow, so it uses the phone layout, the
 * sheet's own header carries the title, and it is never the after-Finish view. A button here that moves to another
 * screen closes the sheet first (src/shell/sheet-leave.ts). `focusExercise`: Show for starts on that exercise when the
 * workout shown has it.
 */
export function StatsScreen({ inSheet = false, focusExercise }: { inSheet?: boolean; focusExercise?: string } = {}) {
  const screenSize = useScreenSize();
  const size = inSheet ? 'phone' : screenSize;
  const wide = size !== 'phone';
  const session = useSession();
  const today = useTodayWorkout();
  const state = useStats();
  const goTo = useGoTo();
  const goBack = useGoBack();
  const params = useLocalSearchParams<{ from?: string }>();
  const from = inSheet ? undefined : params.from;
  const units = today.units;

  const workouts = allWorkouts(today.finished, session.history, units);
  // The first of today's finished workouts, else the newest finished one in the history (GYM-144).
  // After Finish it stays on the workout just finished, also when its date is changed to an earlier day (GYM-461).
  const newest = (from === 'finish' && today.finished.find((workout) => workout.finishedAt === today.justFinished)) || today.finished[0];
  const shown = workouts.find((workout) => workout.today === newest && workout.today) ?? workouts.find((workout) => !workout.today);
  // In the sheet over a workout, Show for starts on the exercise on the page when the workout shown has it (GYM-251).
  const focusKey = shown ? statsFocusKey(showForOptions(shown).map((option) => option.key), focusExercise) : '';
  useEffect(() => {
    if (focusKey) setStats({ view: focusKey });
  }, [focusKey]);
  const fromFinish = from === 'finish' && !!shown?.today && !state.closed.includes(shown.key);
  // After Finish the slider's first stop is this workout alone, not the whole day (GYM-488, GYM-489).
  const onlyShown = fromFinish && state.range === 0;
  const savedAs = shown ? state.savedAs[shown.key] : undefined;
  const save = () => shown && saveAsWorkout(shown, units);
  // Finish with no set checked off: nothing to show and nothing counted (GYM-253).
  const logged = !(fromFinish && !!shown && nothingLogged(shown));
  // Only while workouts stay on the phone: a build with the server on saves them online (GYM-397).
  // While saving fails, the warning at the top of the app speaks instead (GYM-397).
  const saveStatus = useSaveStatus();
  const kept = fromFinish && logged && saveStatus === 'ok' ? savedWhere(Platform.OS === 'web', process.env.EXPO_PUBLIC_USE_SERVER === '1') : null;
  const [shareMessage, setShareMessage] = useState('');
  const [askDontSave, setAskDontSave] = useState(false);
  const shareNow = () => {
    if (!shown) return;
    setShareMessage('');
    void shareFinished(shown).then((result) => setShareMessage(result.message));
  };
  // Saved workouts is on Home (GYM-362).
  const openSaved = () => {
    setSession({ pickStep: 'groups' });
    goTo(savedWorkoutsPath);
  };
  const saveBlock = shown ? (
    <SaveAsWorkout
      key={shown.key}
      savedAs={savedAs}
      name={shown.today?.name ?? ''}
      fallbackName={workoutName('', shown.groups, shown.daysAgo)}
      onName={(name) => renameWorkout(shown, name)}
      onSave={save}
      onOpenSaved={openSaved}
    />
  ) : null;
  // The way back from the summary is Home (GYM-253): the workout just finished is cut out of the trail, so the top
  // bar's back button names Home and goes Home. openAfterFinish has already put Home under it in the router.
  useFocusEffect(
    useCallback(() => {
      if (!fromFinish) return;
      const trail = getSession().trail;
      const want = trail.includes(screens.stats.path) ? [screens.home.path, screens.stats.path] : [screens.home.path];
      if (trail.length === want.length && trail.every((path, at) => path === want[at])) return;
      setSession({ trail: want });
    }, [fromFinish])
  );
  // Nothing logged, or Cancel, don't save workout: the workout is thrown away and the way on is Home.
  const discard = () => {
    if (!shown?.today) return;
    discardFinished(shown.today);
    goTo(screens.home.path);
  };
  // GYM-145 (issue 758) with the slim app (GYM-314): the summary's Done used to open the Leaderboard. With the
  // Leaderboard hidden it would be a dead end, so Done goes Home, which is where the summary's own back button
  // already goes (GYM-253) and where the finished workout now shows on the week calendar. Nothing is deleted:
  // one line in src/slim/slim-loop.ts brings the Leaderboard back and Done opens it again as GYM-78 built it.
  const leaderboardOff = areaHidden('leaderboard');
  const done = () => {
    if (!shown) return;
    finishUp(shown.key);
    if (leaderboardOff) {
      goTo(screens.home.path);
      return;
    }
    // The Leaderboard as the next step after a finished workout: Back to Stats, Finish, Ask AI for a critique (GYM-78).
    openLeaderboardAfterWorkout();
  };
  // "15 sets unfinished, Back to the workout" for about 8 seconds after any Finish, and until the person leaves Stats
  // (Ryan, 2026-12-08 and 2026-12-21). Reopen workout stays after the bar goes, so what Finish kept stays with it.
  const [undoShown, setUndoShown] = useState(false);
  useFocusEffect(
    useCallback(() => {
      const undo = getFinishUndo();
      const left = undo ? undoMs - (Date.now() - undo.at) : 0;
      if (!undo || left <= 0 || !getTodayWorkout().finished.includes(undo.workout)) {
        clearFinishUndo();
        setUndoShown(false);
        return;
      }
      setUndoShown(true);
      const timer = setTimeout(() => setUndoShown(false), left);
      return () => {
        clearTimeout(timer);
        clearFinishUndo();
        setUndoShown(false);
      };
    }, [])
  );
  // One way back for Back to the workout (the bar and the cards) and Reopen workout, so they always do the same.
  const back = () => {
    if (!shown?.today) return;
    setUndoShown(false);
    const unfinished = leftOff(shown)?.next.exercise.id;
    if (!undoFinish(session.pickedExercises, unfinished)) reopenWorkout(shown.today, session.pickedExercises, unfinished);
    // A step back (GYM-248): the Workout screen's own back button then names where it came from.
    goBack(screens.workout.path);
    // Keyboard focus follows to the reopened workout: its first set, else its sets card (validation, GYM-144).
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      let tries = 0;
      const focusFirstSet = () => {
        const visible = (tid: string) =>
          [...document.querySelectorAll<HTMLElement>(`[data-testid="screen-5"] [data-testid="${tid}"]`)].find((e) => e.offsetParent !== null);
        const first = visible('set-1');
        const card = visible('sets-card');
        if (first) {
          first.focus();
          return;
        }
        if (card && tries > 10) {
          card.setAttribute('tabindex', '-1');
          card.focus();
          return;
        }
        if (++tries < 30) setTimeout(focusFirstSet, 80);
      };
      setTimeout(focusFirstSet, 80);
    }
  };
  const goPro = useOpenGoPro();
  const isPro = session.plan === 'pro';
  const showDone = isPro && fromFinish && logged;
  // Reopen workout and Done float over the page, so they step aside while the workout is being named (GYM-360).
  const keyboardOpen = useKeyboardOpen();
  // How many planned sets were never checked off, named on the bar in place of a confirm step (GYM-72).
  const leftOut = undoShown && shown ? unloggedSets(shown) : 0;

  // Server build: the range shown, asked of the server (null answers keep the numbers added up on the device).
  const liveView = shown && showForOptions(shown).some((option) => option.key === state.view) ? state.view : 'total';
  const liveQuery =
    shown && isPro && !onlyShown ? { today: dayKey(dateFor(shown.daysAgo)), days: rangeStops[state.range].days, unit: units, version: `${today.finished.length}/${session.history.length}` } : null;
  const liveTotal = useLiveTotal(liveView === 'total' ? liveQuery : null);
  const liveTimes = useLiveTimes(liveView === 'total' ? liveQuery : null, shown ? shown.exercises.map((item) => item.id) : []);
  const liveExercise = useLiveExercise(liveView === 'total' ? null : liveQuery, liveView === 'total' ? undefined : liveView);
  const bodyWeight = useBodyWeight(units, String(today.finished.length));

  const empty = (
    <View style={styles.card} testID="stats-empty">
      <Text accessibilityRole="header" style={type.heading}>
        No workouts yet
      </Text>
      <Text style={type.body}>Finish your first workout to see your stats here.</Text>
      <Button label="Start workout" variant="primary" testID="stats-start-workout" onPress={() => goTo(screens.home.path)} />
    </View>
  );

  const body = (() => {
    // Never finished a workout: the same "No workouts yet" for Free and Pro; Free gets the locked card once there is one.
    if (!shown) return empty;
    // Finish with nothing checked off: a plain message with a way back, Free or Pro (GYM-253).
    if (!logged) return <NothingLoggedCard onBack={back} onClose={discard} />;

    if (!isPro) {
      const lockedStats = (
        <LockedCard
          testID="stats-locked"
          title="Stats are part of Pro"
          text="Go Pro to see weight moved, charts for every exercise, your overall weight score and how each workout compares with last time."
          onGoPro={goPro}
        />
      );
      if (fromFinish) {
        const total = totalStats([shown]);
        return (
          <>
            <FreeSummary
              moved={weightText(total.moved, units)}
              sets={numberText(total.sets)}
              time={minutesText(total.minutes)}
              save={saveBlock}
              onBack={back}
              onDone={done}
            />
            {lockedStats}
            {/* The Leaderboard lock is off while the slim app hides the Leaderboard (GYM-314). Free only, so nobody sees it today. */}
            {leaderboardOff ? null : (
              <LockedCard
                testID="leaderboard-locked"
                title="Unlock with Pro to see the Leaderboard"
                text="Go Pro to see how you rank against friends and the world on weight moved."
                onGoPro={goPro}
              />
            )}
          </>
        );
      }
      return lockedStats;
    }

    const options = showForOptions(shown);
    const view = options.some((option) => option.key === state.view) ? state.view : 'total';
    const stop = rangeStops[state.range];
    const rangeWord = onlyShown ? 'This workout' : state.range === 0 ? (shown.daysAgo === 0 ? 'Today' : 'That day') : stop.spoken;
    const range = countedWorkouts(workouts, shown, stop.days, onlyShown);
    const left = shown.today ? leftOff(shown) : null;
    const exercise = view === 'total' ? undefined : shown.exercises.find((item) => item.id === view);

    let numbers: React.ReactNode;
    if (!exercise) {
      const total = liveTotal ?? totalStats(range);
      numbers = (
        <>
          <Tiles
            columns={wide ? 4 : 2}
            tiles={[
              { key: 'moved', label: 'Weight moved', value: weightText(total.moved, units) },
              { key: 'workouts', label: 'Workouts', value: numberText(total.workouts) },
              { key: 'sets', label: 'Sets done', value: numberText(total.sets) },
              { key: 'time', label: 'Time training', value: minutesText(total.minutes) },
            ]}
          />
          <LineChart
            testID="stats-lines"
            units={units}
            rangeWord={rangeWord}
            lines={exerciseLines(shown.exercises, liveTimes ?? timesDone(range, shown.exercises.map((item) => item.id)))}
          />
          {areaHidden('statsMovedBars') ? null : (
            <BarChart
              title="Weight moved, by exercise"
              testID="stats-chart"
              barLegend={`Bars: weight moved (${units})`}
              lineLegend="Line: reps"
              summary={`Weight moved by exercise, ${rangeWord}: ${total.bars.map((bar) => `${bar.name} ${weightText(bar.moved, units)}, ${numberText(bar.reps)} reps`).join('; ')}`}
              bars={total.bars.map((bar) => ({
                key: bar.id,
                label: bar.name,
                value: bar.moved,
                // The same one decimal as the Weight moved tile (weightText without the unit, which the legend carries).
                valueText: numberText(bar.moved),
                line: bar.reps,
                spoken: `${bar.name}: ${weightText(bar.moved, units)}, ${numberText(bar.reps)} reps`,
              }))}
            />
          )}
          <ExercisesTable workouts={workouts} shown={shown} units={units} />
          <ScoreCard moved={total.moved} bestLift={total.bestLift} bodyWeight={bodyWeight} units={units} rangeWord={rangeWord} />
        </>
      );
    } else if (timedExercise(exercise)) {
      // Logged by time: minutes only, with no weights, reps or score (GYM-471).
      const stats = timeStats(range, exercise.id);
      numbers = (
        <>
          <Tiles
            columns={wide ? 4 : 2}
            tiles={[
              { key: 'time-total', label: 'Total time', value: timeText(stats.total) },
              { key: 'time-longest', label: 'Longest', value: timeText(stats.longest) },
              { key: 'sessions', label: 'Sessions', value: numberText(stats.sessions) },
              { key: 'time-change', label: 'This workout', value: compareText(exercise, lastTime(workouts, shown, exercise.id), units) },
            ]}
          />
          <BarChart
            title={`Minutes, ${exercise.name}`}
            testID="stats-chart"
            barLegend="Bars: minutes"
            latestLegend="Orange: newest session"
            summary={`Minutes of ${exercise.name}, by session, ${rangeWord}: ${stats.bars.map((bar) => `${bar.label} ${timeText(bar.minutes)}`).join('; ')}`}
            bars={stats.bars.map((bar) => ({ key: bar.key, label: bar.label, value: bar.minutes, valueText: numberText(bar.minutes), spoken: `${bar.label}: ${timeText(bar.minutes)}` }))}
          />
        </>
      );
    } else {
      const stats = liveExercise ?? exerciseStats(range, exercise.id);
      const bodyweight = stats.bars.length > 0 && stats.top === 0;
      const change = stats.change === null ? 'One session' : stats.change === 0 ? 'No change' : `${stats.change > 0 ? '+' : '-'}${weightText(Math.abs(stats.change), units)}`;
      numbers = (
        <>
          <Tiles
            columns={wide ? 4 : 2}
            tiles={[
              { key: 'top', label: 'Top weight', value: stats.top > 0 ? weightText(stats.top, units) : 'Bodyweight' },
              { key: 'change', label: 'Change in range', value: change },
              { key: 'sessions', label: 'Sessions', value: numberText(stats.sessions) },
              { key: 'one-rep-max', label: 'Est. one-rep max', value: stats.oneRepMax > 0 ? weightText(stats.oneRepMax, units) : 'None' },
            ]}
          />
          {bodyweight ? (
            // Bodyweight: no weight to chart, so the bars are the reps of the top set and there is no line.
            <BarChart
              title={`Reps in the top set, ${exercise.name} (bodyweight)`}
              testID="stats-chart"
              barLegend="Bars: reps (bodyweight)"
              latestLegend="Orange: newest session"
              summary={`Reps in the top set of ${exercise.name}, bodyweight, by session, ${rangeWord}: ${stats.bars.map((bar) => `${bar.label} ${numberText(bar.reps)} reps`).join('; ')}`}
              bars={stats.bars.map((bar) => ({
                key: bar.key,
                label: bar.label,
                value: bar.reps,
                valueText: numberText(bar.reps),
                spoken: `${bar.label}: bodyweight for ${numberText(bar.reps)} reps`,
              }))}
            />
          ) : (
            <BarChart
              title={`Top weight, ${exercise.name}`}
              testID="stats-chart"
              barLegend={`Bars: top weight (${units})`}
              lineLegend="Line: reps in the top set"
              latestLegend="Orange: newest session"
              summary={`Top weight of ${exercise.name} by session, ${rangeWord}: ${stats.bars.map((bar) => `${bar.label} ${weightText(bar.top, units)}`).join('; ')}`}
              bars={stats.bars.map((bar) => ({
                key: bar.key,
                label: bar.label,
                value: bar.top,
                valueText: numberText(bar.top),
                line: bar.reps,
                spoken: `${bar.label}: ${weightText(bar.top, units)} for ${numberText(bar.reps)} reps`,
              }))}
            />
          )}
          <SetsTable exercise={exercise} before={lastTime(workouts, shown, exercise.id)} units={units} />
          <ScoreCard moved={stats.moved} bestLift={stats.top} bodyWeight={bodyWeight} units={units} rangeWord={rangeWord} />
        </>
      );
    }

    return (
      <>
        <View style={styles.headline}>
          {shown.daysAgo > 0 ? (
            <Text style={styles.date} testID="stats-date">
              Your last workout, {longDate(shown.daysAgo)}
            </Text>
          ) : null}
          <Text style={type.small} testID="stats-workout-name">
            {shown.name}
          </Text>
        </View>
        <View style={styles.card} testID="stats-what-to-show">
          <View style={wide ? styles.showForWide : undefined}>
            <ShowFor options={options} value={view} onChange={(key) => setStats({ view: key })} />
          </View>
          <RangeSlider value={state.range} onChange={(next) => setStats({ range: next })} rangeWord={rangeWord} />
        </View>
        {numbers}
        {fromFinish && !areaHidden('finishRecords') ? <RecordsCard records={recordsIn(shown, workouts)} units={units} /> : null}
        {fromFinish ? (
          <FinishUpCard
            note={state.draftFor === shown.key ? state.draftNote : ''}
            share={state.draftFor === shown.key ? state.draftShare : false}
            onNote={(text) => setStats({ draftFor: shown.key, draftNote: text, draftShare: state.draftFor === shown.key ? state.draftShare : false })}
            onShare={(next) => setStats({ draftFor: shown.key, draftShare: next, draftNote: state.draftFor === shown.key ? state.draftNote : '' })}
            save={saveBlock}
            onShareNow={shareNow}
            shareMessage={shareMessage}
          />
        ) : (
          <View style={styles.card} testID="stats-save-card">
            <SaveButton savedAs={savedAs} onSave={() => save()} />
          </View>
        )}
        {fromFinish && shown.today ? (
          <View style={styles.card} testID="stats-day-card">
            <Text style={type.bodyBold} testID="stats-saved-day" accessibilityLiveRegion="polite">
              Saved on {longDate(shown.daysAgo)}
            </Text>
            <ChangeDay workout={shown.today} testID="stats-change-day" />
            <ChangeTimes workout={shown.today} minutes={shown.minutes} testID="stats-change-times" />
            <ChangeInFinished workout={shown.today} testID="stats-change-exercise" />
          </View>
        ) : null}
        {/* Ryan, 2026-12-21: "we also need a cancle do not save workout button". It loses checked sets, so it asks once. */}
        {fromFinish ? (
          <Button label="Cancel, don't save workout" variant="secondary" testID="stats-dont-save" onPress={() => setAskDontSave(true)} />
        ) : null}
        {left && !(fromFinish && areaHidden('finishLeftOff')) ? (
          <LeftOffCard
            left={left}
            units={units}
            onPickUp={() => {
              if (!shown.today) return;
              reopenWorkout(shown.today, session.pickedExercises, left.next.exercise.id);
              goTo(screens.workout.path);
            }}
          />
        ) : null}
      </>
    );
  })();

  return (
    <View style={styles.root} testID={`screen-${screens.stats.number}`}>
      <ScrollView contentContainerStyle={[styles.body, wide && styles.bodyWide, showDone && (leaderboardOff ? styles.bodyWithDone : styles.bodyWithDoneStacked)]}>
        <View style={[styles.columns, size === 'desktop' && styles.columnsDesktop]}>
          <View style={[styles.main, size === 'desktop' && isPro && styles.mainDesktop]}>
            {inSheet ? null : (
              <Text accessibilityRole="header" style={type.title}>
                Stats
              </Text>
            )}
            {undoShown ? (
              <View style={styles.undoBar} testID="stats-undo-bar" accessibilityLiveRegion="polite" role="status">
                <Text style={[type.bodyBold, styles.undoText]} testID="stats-undo-text">
                  {undoBarText(leftOut)}
                </Text>
                <Button label="Back to the workout" variant="secondary" testID="stats-undo" onPress={back} style={styles.undoButton} />
              </View>
            ) : null}
            {kept ? (
              <View style={styles.kept} testID="stats-saved-where" accessible>
                <Text style={type.bodyBold}>{kept.title}</Text>
                <Text style={type.small}>{kept.detail}</Text>
              </View>
            ) : null}
            {body}
            {/* Not trained lately (GYM-906): which muscle groups have waited longest. */}
            {fromFinish && areaHidden('finishNotTrained') ? null : <NotTrainedCard />}
            {testBuild && !inSheet && !leaderboardOff ? (
              <PlaceholderButton
                label={`Open ${screens.leaderboard.number} ${screens.leaderboard.name}`}
                testID={`open-${screens.leaderboard.number}`}
                onPress={() => open(screens.leaderboard.path)}
              />
            ) : null}
          </View>
          {size === 'desktop' && isPro ? (
            <View style={styles.side} testID="stats-favorites">
              <Favorites />
            </View>
          ) : null}
        </View>
      </ScrollView>
      {askDontSave && showDone && shown ? (
        <DontSaveSheet
          sets={shown.exercises.reduce((sum, exercise) => sum + exercise.sets.filter((set) => set.done && set.minutes === undefined).length, 0)}
          onKeep={() => setAskDontSave(false)}
          onDiscard={() => {
            setAskDontSave(false);
            discard();
          }}
        />
      ) : null}
      {showDone && !keyboardOpen ? (
        <View style={wide ? styles.doneSlotWide : styles.doneSlot} pointerEvents="box-none">
          {/* Ryan, 2026-12-21: "we also need a button to re open the workout before pressing done." */}
          <Button label="Reopen workout" variant="secondary" testID="stats-reopen" onPress={back} style={styles.doneButton} />
          {/* With the Leaderboard hidden there is nothing to compare against, so the button says where it goes (GYM-145, GYM-314). */}
          <Button
            label={leaderboardOff ? 'Done' : 'Done: see how you compare'}
            variant="primary"
            testID="stats-done"
            onPress={done}
            style={styles.doneButton}
          />
        </View>
      ) : null}
    </View>
  );
}

/** Reopen workout and Done side by side; they stack when a long label or a narrow phone leaves no room. */
const doneRow = { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm } as const;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  body: { padding: spacing.lg, paddingBottom: spacing.xxl },
  bodyWide: { padding: spacing.xl },
  bodyWithDone: { paddingBottom: 120 },
  // The longer Done label puts Reopen workout and Done on two rows on a phone.
  bodyWithDoneStacked: { paddingBottom: 180 },
  columns: { gap: spacing.xl },
  columnsDesktop: { flexDirection: 'row', alignItems: 'flex-start' },
  main: { flex: 1, minWidth: 0, gap: spacing.lg, maxWidth: 880, width: '100%' },
  mainDesktop: { maxWidth: 820 },
  side: { width: 320, gap: spacing.md },
  headline: { gap: 2, marginTop: -spacing.sm },
  date: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.accent },
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  showForWide: { maxWidth: 360 },
  kept: { gap: spacing.xs, padding: spacing.md, paddingLeft: spacing.lg, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  undoBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    paddingLeft: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  undoText: { flex: 1, minWidth: 124 },
  undoButton: { paddingHorizontal: spacing.md },
  doneSlot: { ...doneRow, position: 'absolute', left: spacing.md, right: spacing.md, bottom: spacing.md },
  doneSlotWide: { ...doneRow, position: 'absolute', right: spacing.xl, bottom: spacing.xl },
  doneButton: { flexGrow: 1, paddingHorizontal: spacing.lg, shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
});
