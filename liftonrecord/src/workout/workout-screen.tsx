/**
 * Screen 5, Workout (GYM-88, GYM-52, GYM-55, GYM-57, GYM-60, GYM-83, GYM-91, GYM-138, GYM-48).
 * The exercise on screen comes from today's picks (session.pickedExercises) and its sets from
 * src/state/today-workout.ts. An exercise opened from search or "How to do it" that is not in
 * today's workout is shown to view only. With no workout in progress, Start workout (or checking
 * the first set) starts one. Finish saves the workout for Stats and opens Stats.
 */

import { Image } from 'expo-image';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Keyboard, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View, type GestureResponderEvent } from 'react-native';

import { Button } from '@/components/button';
import { Icon, Star } from '@/components/icon';
import { colors, layout, radius, spacing, touchTarget, type } from '@/constants/theme';
import { isRecovery } from '@/exercises/recovery';
import { usePicture } from '@/exercises/stills';
import { areTimes, isTimed } from '@/exercises/timed';
import { BannerAd } from '@/home/banner-ad';
import { openCoach, prepareCoach } from '@/coach/actions';
import { useKeyboardOpen } from '@/hooks/use-keyboard-open';
import { useScreenSize } from '@/hooks/use-screen-size';
import { exerciseById } from '@/pick/library';
import { StandardPanel } from '@/pick/your-workout/standard-panel';
import { setPicked, toggleStarred } from '@/pick/picks';
import { backToExerciseList, open, openAfterFinish, useGoTo, useOpenGoPro } from '@/shell/navigate';
import { PlaceholderButton } from '@/shell/placeholder';
import { screens } from '@/shell/routes';
import { areaHidden } from '@/slim/slim-loop';
import { getSession, setSession, useSession, type Session } from '@/state/session';
import { setsFor, setTodayWorkout, useTodayWorkout, type TodayWorkout } from '@/state/today-workout';
import { setStats } from '@/stats/store';
import { defaultGoal, goalFromInline } from '@/workout-settings/options';

import { ChangedLine, ChangeExerciseSheet } from './change-exercise-sheet';
import { changeInWorkout, useChangedInWorkout } from './change-exercise-store';
import { clipLength, hasModel, ModelBox, startingModel, type ModelState } from './model-box';
import { Comments, Related, SuggestionBox, Videos, WhyItWorks, YourStats } from './sections';
import { LogBar } from './log-bar';
import { setsMostlyOut, type SetsPlace } from './log-bar-rules';
import { ExerciseTimer } from './running-time';
import { RecordMessageBox } from './record-message';
import { noteSetChecked } from './records';
import { SetsCard } from './sets-card';
import { TimeCard } from './time-card';
import { suggestedSets, suggestionPlan } from './suggested';
import { relatedExercises } from './stand-in';
import { tapAwayArea } from './tap-away';
import { exerciseName, finishWorkout, getSwappedOut, lastTime, markSwappedOut, startWorkout } from './store';
import { clockOf } from './times';
import { TodayPlan } from './today-plan';
import { todayPlanLine } from './today-plan-line';
import { TodayTiles, HowTo } from './today-tiles';
import { Chip, Note, Section } from './ui';
import { opensAsSheet } from './sheet-rules';
import { useExerciseSwipe } from './use-exercise-swipe';
import { WorkoutSheet, type WorkoutSheetKind } from './workout-sheet';

const showTestButtons = __DEV__ || process.env.EXPO_PUBLIC_TEST_BUILD === '1';

type Jump = 'how' | 'sets' | 'why' | 'stats' | 'related' | 'videos' | 'comments';
const jumps: { key: Jump; label: string }[] = [
  { key: 'sets', label: 'Log sets' },
  { key: 'how', label: 'How to' },
  { key: 'why', label: 'Why it works' },
  { key: 'stats', label: 'Your stats' },
  { key: 'related', label: 'Easier, harder, similar' },
  { key: 'videos', label: 'Videos' },
  { key: 'comments', label: 'Comments' },
];

export function WorkoutScreen() {
  // Finish clears the picks before the summary has opened. This page keeps what it showed until it is left, so it never
  // says "Nothing picked for today yet" in between (GYM-475).
  const [leaving, setLeaving] = useState<{ session: Session; today: TodayWorkout } | null>(null);
  const liveSession = useSession();
  const liveToday = useTodayWorkout();
  const session = leaving?.session ?? liveSession;
  const today = leaving?.today ?? liveToday;
  const keyboardOpen = useKeyboardOpen();
  const size = useScreenSize();
  const wide = size !== 'phone';
  const goTo = useGoTo();
  const openGoPro = useOpenGoPro();
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const content = useRef<React.ComponentRef<typeof View>>(null);
  // Where things sit in the main scroll, for the jump chips and the pinned logger (GYM-250).
  // Kept in a ref so scrolling only renders the page again when the logger comes or goes.
  const geo = useRef<SetsPlace>({ scrollY: 0, view: 0, contentY: 0, chips: 0, setsY: 0, setsHeight: 0 });
  const [setsOut, setSetsOut] = useState(false);
  const measure = (change: Partial<SetsPlace>) => setSetsOut(setsMostlyOut(Object.assign(geo.current, change)));
  const [openRequest, setOpenRequest] = useState<{ index: number; stamp: number } | undefined>(undefined);
  const howRef = useRef<React.ComponentRef<typeof View>>(null);
  const setsRef = useRef<React.ComponentRef<typeof View>>(null);
  const whyRef = useRef<React.ComponentRef<typeof View>>(null);
  const statsRef = useRef<React.ComponentRef<typeof View>>(null);
  const relatedRef = useRef<React.ComponentRef<typeof View>>(null);
  const videosRef = useRef<React.ComponentRef<typeof View>>(null);
  const commentsRef = useRef<React.ComponentRef<typeof View>>(null);
  const [model, setModel] = useState<ModelState>(startingModel);
  const [howOpen, setHowOpen] = useState(false);
  const [gear, setGear] = useState(false);
  const [message, setMessage] = useState('');
  // Coach or Stats open as a sheet over this page during a workout (GYM-251).
  const [sheet, setSheet] = useState<WorkoutSheetKind | null>(null);
  const closeSheet = useCallback(() => setSheet(null), []);
  // Change exercise is open over the page (GYM-463).
  const [changing, setChanging] = useState(false);
  const changed = useChangedInWorkout();

  const picks = session.pickedExercises;
  const inProgress = session.workoutInProgress;
  const opened = session.openedExercise;
  // An exercise opened from search or How to do it that is one of today's picks simply becomes the one on screen.
  useEffect(() => {
    if (opened && picks.includes(opened)) {
      setTodayWorkout({ currentExercise: opened });
      setSession({ openedExercise: '' });
    }
  }, [opened, picks]);
  // A workout started from Home has no start time yet.
  useEffect(() => {
    if (inProgress && today.startedAt === 0) setTodayWorkout({ startedAt: Date.now() });
  }, [inProgress, today.startedAt]);
  // Viewing an exercise lasts while the screen is showing; coming back later shows the workout.
  useFocusEffect(
    useCallback(
      () => () => {
        // What is picked from here on is new to this workout (GYM-386).
        setSession({ openedExercise: '', picksBefore: null });
        setHowOpen(false);
        setLeaving(null);
      },
      []
    )
  );

  const viewing = opened && !picks.includes(opened) ? opened : '';
  const current = viewing || (picks.includes(today.currentExercise) ? today.currentExercise : picks[0] ?? '');
  // Always start at the top when switching to a different exercise, including from Home search.
  useEffect(() => {
    if (current) scroll.current?.scrollTo({ y: 0, animated: false });
  }, [current]);
  // The stand-in clip moves while Play is on, so the controls visibly do something. A real model keeps its own time (GYM-238).
  const standIn = !hasModel(current);
  useEffect(() => {
    if (!model.playing || !standIn) return;
    const timer = setInterval(() => setModel((m) => ({ ...m, at: (m.at + (m.speed === '1x' ? 0.5 : 0.25)) % clipLength })), 500);
    return () => clearInterval(timer);
  }, [model.playing, standIn]);
  const index = picks.indexOf(current);
  // Finish workout shows on the last exercise only (Ryan, 2026-12-26, GYM-374). With no exercises left it still shows.
  const canFinish = inProgress && index === picks.length - 1;
  const exercise = current ? exerciseById(current) : undefined;
  const picture = usePicture(current);
  const name = current ? exerciseName(current) : '';
  const last = current ? lastTime(session, current, today.units, today.finished) : undefined;
  const rows = current ? setsFor(current, last, today) : [];
  // The suggested weight beside the suggested reps for each set (GYM-282): the reps of the saved style and a
  // weight worked out from last time for those reps and the goal's effort, so the goal and style both change it.
  const goal = goalFromInline(session.goal) ?? defaultGoal;
  const suggested = current ? suggestedSets(suggestionPlan(today, goal), rows.length, last) : [];
  // The time of the exercise that is open runs on since the last set of the workout (GYM-487).
  const clock = inProgress && !viewing ? clockOf(today) : null;
  const timer = clock ? <ExerciseTimer before={clock.ms[current] ?? 0} since={clock.mark} /> : null;
  const starred = session.starredExercises.includes(current);

  const show = (id: string) => {
    setTodayWorkout({ currentExercise: id });
    setSession({ openedExercise: '' });
    setHowOpen(false);
    setMessage('');
    scroll.current?.scrollTo({ y: 0, animated: false });
  };
  const { width } = useWindowDimensions();
  // Scrolls the open set, with its buttons, up above Android's keyboard (GYM-375). Android itself only brings the box
  // being typed in into view.
  const frame = useRef<React.ComponentRef<typeof View>>(null);
  const reveal = (row: React.ComponentRef<typeof View>) => {
    const keyboard = Keyboard.metrics();
    if (!keyboard) return;
    row.measureInWindow((_x, y, _w, rowHeight) => {
      const hidden = y + rowHeight + spacing.md - keyboard.screenY;
      if (hidden > 0) scroll.current?.scrollTo({ y: geo.current.scrollY + hidden, animated: true });
    });
  };
  /** With the keyboard closed: brings a question about a set above the Finish button (GYM-917). */
  const revealQuestion = (row: React.ComponentRef<typeof View>) => {
    frame.current?.measureInWindow((_fx, top, _fw, height) => {
      row.measureInWindow((_x, y, _w, rowHeight) => {
        const hidden = y + rowHeight + spacing.md - (top + height - (wide ? 0 : 96));
        if (hidden > 0) scroll.current?.scrollTo({ y: geo.current.scrollY + hidden, animated: true });
      });
    });
  };
  const swipe = useExerciseSwipe({
    page: content,
    frame,
    index: viewing ? -1 : index,
    count: picks.length,
    width,
    onStep: (direction) => show(picks[index + direction]),
  });
  // Both the swipe and tapping away need to know where a finger comes down.
  const onTouchStart =
    Platform.OS === 'web'
      ? undefined
      : (e: GestureResponderEvent) => {
          swipe.handlers.onTouchStart?.(e);
          tapAwayArea.onTouchStart?.(e);
        };
  const step = (direction: 1 | -1) => {
    if (picks.length === 0) return;
    const at = index < 0 ? 0 : (index + direction + picks.length) % picks.length;
    show(picks[at]);
  };
  // Stats reads the newest finished workout and can reopen it (reopenWorkout in src/stats/actions.ts).
  const finish = () => {
    // Finish can be undone on Stats (Ryan, 2026-12-08).
    // A second tap while the summary opens must not finish it twice.
    if (!getSession().workoutInProgress || !finishWorkout(session, { undo: true })) return;
    setLeaving({ session, today });
    // The summary starts on this workout, wherever its slider was left (GYM-488, GYM-489).
    setStats({ range: 0 });
    // The summary opens on top of Home, so Back from it never reopens the workout just finished (GYM-253).
    openAfterFinish(`${screens.stats.path}?from=finish`);
  };
  const toPick = (pickStep: 'groups' | 'exercises', addGroup?: string) => {
    const change: Parameters<typeof setSession>[0] = { pickStep };
    if (addGroup && !session.selectedGroups.includes(addGroup)) change.selectedGroups = [...session.selectedGroups, addGroup];
    setSession(change);
    goTo(screens.pickExercises.path);
  };
  const jump = (key: Jump) => {
    if (key === 'how') setHowOpen(true);
    const target = { how: howRef, sets: setsRef, why: whyRef, stats: statsRef, related: relatedRef, videos: videosRef, comments: commentsRef }[key].current;
    const host = content.current;
    if (!target || !host) return;
    // Wait a frame so an opening How to do it bar has its height.
    requestAnimationFrame(() =>
      target.measureLayout(
        host,
        (_x: number, y: number) => scroll.current?.scrollTo({ y: Math.max(0, y - spacing.sm), animated: true }),
        () => {}
      )
    );
  };
  // The pinned logger's set line: back to Sets and reps with that set open to change it.
  const openSet = (setIndex: number) => {
    setOpenRequest((before) => ({ index: setIndex, stamp: (before?.stamp ?? 0) + 1 }));
    jump('sets');
  };
  const addToToday = (id: string): boolean => {
    if (picks.includes(id)) return false;
    setPicked([...picks, id]);
    return true;
  };
  // The chosen exercise takes the place of the one on screen. Sets logged on the old one stay in today's record.
  const swapIn = (id: string) => {
    if (index < 0 || id === current) return;
    const next = picks.filter((item) => item !== id);
    next[next.indexOf(current)] = id;
    markSwappedOut(current);
    setPicked(next);
    setTodayWorkout({ currentExercise: id });
  };

  const doneCounts: Record<string, string> = {};
  const names: Record<string, string> = {};
  for (const id of picks) {
    const list = setsFor(id, lastTime(session, id, today.units, today.finished), today);
    names[id] = exerciseName(id);
    doneCounts[id] = `${list.filter((row) => row.done).length} of ${list.length} sets done`;
  }

  if (!current) {
    return (
      <View style={styles.root} testID={`screen-${screens.workout.number}`}>
        <ScrollView contentContainerStyle={[styles.body, wide && styles.bodyWide]}>
          <Section title={inProgress ? 'Workout in progress' : 'Nothing picked for today yet'} testID="workout-empty">
            <Text style={type.body}>Pick today&apos;s exercises to see them here, with their sets and reps.</Text>
            <Button label="Pick today's exercises" variant="primary" testID="empty-pick" onPress={() => toPick('groups')} />
            {inProgress ? <Button label="Finish workout" variant="secondary" testID="empty-finish" onPress={finish} /> : null}
          </Section>
          <TestButtons />
        </ScrollView>
      </View>
    );
  }

  const strip = (
    <View style={styles.strip} testID="workout-strip">
      {viewing ? (
        <Text style={[type.bodyBold, styles.stripCount]} testID="strip-viewing">
          Viewing, not in today&apos;s workout
        </Text>
      ) : (
        <View style={styles.stripCount}>
          <Text style={type.bodyBold} testID="strip-count">
            Exercise {index + 1} of {picks.length}
          </Text>
          <View style={styles.dots} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {picks.map((id, i) => (
              <View key={id} style={[styles.dot, i === index && styles.dotOn]} />
            ))}
          </View>
        </View>
      )}
      {!viewing && picks.length > 1 ? (
        <View style={styles.stripButtons}>
          <Chip label="Previous" accessibilityLabel="Previous exercise" testID="strip-previous" onPress={() => step(-1)} />
          <Chip label="Next" accessibilityLabel="Next exercise" testID="strip-next" onPress={() => step(1)} />
        </View>
      ) : null}
    </View>
  );

  const heading = (
    <View style={styles.heading}>
      {picture !== undefined ? (
        // The still picture of a top 50 exercise (GYM-237); decoration, the name beside it says what it is.
        <View aria-hidden style={styles.headerPicture} testID="exercise-picture">
          <Image source={picture} style={styles.headerPictureImage} contentFit="cover" accessible={false} />
        </View>
      ) : null}
      <Text accessibilityRole="header" style={styles.name} testID="exercise-name">
        {name}
      </Text>
      <View style={styles.headingButtons}>
        {/* An arrow going round backwards instead of words, so it takes no room from the sets (Ryan, 2026-12-31, GYM-463). */}
        {viewing ? null : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Change ${name} to another exercise and keep its sets`}
            testID="exercise-change"
            onPress={() => {
              Keyboard.dismiss();
              setChanging(true);
            }}
            style={({ pressed }) => [styles.star, pressed && styles.pressed]}>
            <Icon name="change" size={24} color={colors.accent} />
          </Pressable>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={starred ? `Remove ${name} from favorites` : `Add ${name} to favorites`}
          accessibilityState={{ selected: starred }}
          testID="exercise-star"
          onPress={() => setSession({ starredExercises: toggleStarred(session.starredExercises, current) })}
          style={({ pressed }) => [styles.star, pressed && styles.pressed]}>
          <Star on={starred} size={26} />
        </Pressable>
      </View>
    </View>
  );

  // Ryan, 2026-12-21: the jump buttons and the four parts under them are off the page for now. Nothing is deleted:
  // one line each in src/slim/slim-loop.ts brings them back (GYM-330 to GYM-334).
  const chips = areaHidden('exerciseJumps') ? null : (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} testID="jump-chips" accessibilityLabel="Jump to a part of the page">
      {jumps.map((item) => (
        <Chip key={item.key} label={item.label} accessibilityLabel={`Jump to ${item.label}`} testID={`jump-${item.key}`} onPress={() => jump(item.key)} />
      ))}
    </ScrollView>
  );

  // Start workout is pinned at the bottom, where Finish workout sits once it is going, so a loaded plan shows it at
  // once (GYM-327). This card says what will start.
  const canStart = !inProgress && !viewing;
  const startCard =
    canStart ? (
      <Section title="Ready when you are" testID="start-card">
        <Text style={type.body}>
          {picks.length} {picks.length === 1 ? 'exercise' : 'exercises'} picked for today. Every set starts unchecked.
        </Text>
      </Section>
    ) : null;

  const viewCard = viewing ? (
    <Section title="Not in today's workout" testID="view-card">
      <Text style={type.body}>You are looking at {name}. Add it to log {isTimed(current) ? 'your time' : 'its sets'}.</Text>
      <Button
        label="Add it to today's workout"
        variant="primary"
        testID="view-add"
        onPress={() => {
          setPicked([...picks, current]);
          setTodayWorkout({ currentExercise: current });
          setSession({ openedExercise: '' });
          setMessage(`${name} added to today's workout.`);
        }}
      />
      {picks.length > 0 ? <Button label={inProgress ? 'Back to your workout' : "Back to today's exercises"} variant="secondary" testID="view-back" onPress={() => setSession({ openedExercise: '' })} /> : null}
    </Section>
  ) : null;

  // Today's groups and Back to muscle groups (Ryan, 2026-12-11, GYM-281 #971), right above Picked for today's place since
  // GYM-351 (Ryan, 2026-12-23).
  const todayPlan = !viewing && picks.length > 0 ? (
    <TodayPlan line={todayPlanLine(session.selectedGroups, picks.map((id) => exerciseById(id)?.group))} onBack={() => toPick('groups')} />
  ) : null;

  const modelBox = (
    <ModelBox
      slug={current}
      name={name}
      group={exercise?.group}
      model={model}
      onModel={(change) => setModel((m) => ({ ...m, ...change }))}
      onTap={session.tapToPlay ? () => setModel((m) => ({ ...m, playing: !m.playing })) : undefined}
      onChangeGroups={() => toPick('groups')}
      downloadButton
    />
  );
  // Off the page for now (Ryan, 2026-12-23, GYM-357): Today: Shoulders sits in its place.
  const tiles = !viewing && picks.length > 0 && !areaHidden('exercisePicked') ? (
    <TodayTiles ids={picks} names={names} current={current} doneCounts={doneCounts} onPick={show} onEdit={() => toPick('exercises')} onAddMore={() => toPick('exercises')} />
  ) : null;
  // A sauna has no steps or muscles to explain (GYM-472).
  const recovery = isRecovery(current);
  const howTo = recovery ? null : (
    <View ref={howRef}>
      <HowTo id={current} name={name} open={howOpen} onToggle={() => setHowOpen(!howOpen)} onJump={(at) => setModel((m) => ({ ...m, at }))} />
    </View>
  );
  const nextId = index >= 0 && index < picks.length - 1 ? picks[index + 1] : undefined;
  const sets = (
    <View ref={setsRef} onLayout={(e) => measure({ setsY: e.nativeEvent.layout.y, setsHeight: e.nativeEvent.layout.height })}>
      {viewing ? null : <RecordMessageBox />}
      {viewing ? (
        viewCard
      ) : areTimes(rows) ? (
        <TimeCard
          key={current}
          id={current}
          name={name}
          rows={rows}
          last={last}
          onReveal={reveal}
          nextName={nextId ? exerciseName(nextId) : undefined}
          onBeforeLog={() => {
            if (!session.workoutInProgress) startWorkout();
          }}
          onNext={() => nextId && show(nextId)}
          onAddWorkout={() => backToExerciseList(screens.workout.path)}
          inProgress={session.workoutInProgress}
          timer={timer}
        />
      ) : (
        <SetsCard
          key={current}
          id={current}
          name={name}
          rows={rows}
          units={today.units}
          last={last}
          carry={today.useLastTime && last ? undefined : today.standardRepsPerSet ? 'weight' : 'both'}
          onRevealQuestion={revealQuestion}
          onReveal={reveal}
          nextName={nextId ? exerciseName(nextId) : undefined}
          onBeforeLog={() => {
            if (!session.workoutInProgress) startWorkout();
          }}
          onNext={() => nextId && show(nextId)}
          onAddWorkout={() => backToExerciseList(screens.workout.path)}
          inProgress={session.workoutInProgress}
          timer={timer}
          onGear={() => setGear(true)}
          // The coach's message box starts with "About (exercise name): " (GYM-133).
          onAskCoach={() => {
            // During a workout the coach opens as a sheet over this page, so the set stays underneath (GYM-251).
            if (!opensAsSheet(session.workoutInProgress)) return openCoach({ about: name });
            prepareCoach({ about: name });
            setSheet('coach');
          }}
          onChecked={(setNumber) => noteSetChecked(current, setNumber)}
          openRequest={openRequest}
          suggested={suggested}
        />
      )}
    </View>
  );
  const why = recovery ? null : (
    <View ref={whyRef}>
      <WhyItWorks key={current} id={current} name={name} />
    </View>
  );
  const stats = (
    <View ref={statsRef}>
      <YourStats
        key={current}
        plan={session.plan}
        id={current}
        name={name}
        units={today.units}
        rows={rows}
        onAllStats={() => {
          // During a workout Stats opens as a sheet over this page, on this exercise when Stats has it (GYM-251).
          if (!opensAsSheet(inProgress)) return open(screens.stats.path);
          setSheet('stats');
        }}
        onGoPro={openGoPro}
      />
    </View>
  );
  const related = areaHidden('exerciseRelated') ? null : (
    <View ref={relatedRef}>
      <Related key={current} related={relatedExercises(exercise)} canChange={!viewing && index >= 0} onSwap={swapIn} onAdd={addToToday} onAll={() => toPick('exercises', exercise?.group)} />
    </View>
  );
  const videos = areaHidden('exerciseVideos') ? null : (
    <View ref={videosRef}>
      <Videos key={current} id={current} name={name}>
        <BannerAd />
      </Videos>
    </View>
  );
  const suggestion = areaHidden('exerciseSuggestions') ? null : <SuggestionBox key={current} id={current} name={name} at={model.at} />;
  const comments = areaHidden('exerciseComments') ? null : (
    <View ref={commentsRef}>
      <Comments key={current} id={current} profileName={session.profileName} />
    </View>
  );

  // Phone: the pinned logger shows while the Sets and reps card is mostly out of view (GYM-250). Off for now, so only
  // Finish workout sits at the bottom and it never moves (Ryan, 2026-12-23, GYM-355). It only makes room for the keyboard.
  const showLogBar = !areaHidden('exerciseLogBar') && !keyboardOpen && !wide && !viewing && index >= 0 && setsOut;
  const logBar = showLogBar ? (
    <View style={styles.logBarSlot}>
      <LogBar
        key={current}
        id={current}
        rows={rows}
        units={today.units}
        nextName={nextId ? exerciseName(nextId) : undefined}
        onBeforeLog={() => {
          if (!session.workoutInProgress) startWorkout();
        }}
        onChecked={(setNumber) => noteSetChecked(current, setNumber)}
        onOpenSet={openSet}
        onNext={() => nextId && show(nextId)}
      />
    </View>
  ) : null;

  // Order from a workout (Ryan, 2026-12-11, GYM-283 #973): sets and reps first, then Picked for today, the 3D model,
  // How to, Why it works and Your stats. The jump buttons come after those, then the rest of the page.
  let page: ReactNode;
  if (wide) {
    // Two columns read left then right: sets and reps, Picked for today | 3D model, How to, Why it works, Your stats.
    page = (
      <>
        <View style={styles.columns}>
          <View style={styles.column} testID="workout-column-first">
            {sets}
            {startCard}
            {todayPlan}
            {tiles}
          </View>
          <View style={styles.column} testID="workout-column-second">
            {modelBox}
            {howTo}
            {why}
            {stats}
          </View>
        </View>
        {chips}
        {related}
        {videos}
        {suggestion}
        {comments}
      </>
    );
  } else {
    page = (
      <>
        {sets}
        {startCard}
        {todayPlan}
        {tiles}
        {modelBox}
        {howTo}
        {why}
        {stats}
        {chips}
        {related}
        {videos}
        {suggestion}
        {comments}
      </>
    );
  }

  return (
    <View ref={frame} style={styles.root} testID={`screen-${screens.workout.number}`}>
      <ScrollView
        ref={scroll}
        // One tap on a button works while the keyboard is up; a tap beside it closes the keyboard (GYM-375).
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={32}
        onScroll={(e) => measure({ scrollY: e.nativeEvent.contentOffset.y })}
        onLayout={(e) => measure({ view: e.nativeEvent.layout.height })}
        contentContainerStyle={[styles.body, wide ? styles.bodyWide : styles.bodyPhone, (canFinish || canStart) && styles.bodyWithFinish, showLogBar && styles.bodyWithLogBar]}>
        <Animated.View
          ref={content}
          testID="workout-swipe"
          {...swipe.handlers}
          {...tapAwayArea}
          onTouchStart={onTouchStart}
          // A swipe can start in the margin at either side of the page too (GYM-381).
          hitSlop={wide ? spacing.xl : spacing.lg}
          style={[styles.stack, !wide && styles.stackPhone, { transform: [{ translateX: swipe.x }] }]}
          onLayout={(e) => measure({ contentY: e.nativeEvent.layout.y })}>
          {strip}
          {heading}
          {changed && changed.to === current ? <ChangedLine changed={changed} testID="exercise-changed" /> : null}
          <Note text={message} testID="workout-message" onPress={() => setMessage('')} />
          {page}
          <TestButtons />
        </Animated.View>
      </ScrollView>
      {logBar}
      {(canFinish || canStart) && !keyboardOpen ? (
        <View
          style={wide ? styles.finishSlotWide : [styles.finishSlot, showLogBar && styles.finishSlotAboveLogBar]}
          pointerEvents="box-none">
          {canFinish ? (
            <Button label="Finish workout" variant="white" testID="finish-workout" onPress={finish} style={styles.finishButton} />
          ) : (
            <Button
              label="Start workout"
              variant="primary"
              testID="workout-start"
              onPress={() => {
                startWorkout();
                setMessage('Workout started.');
              }}
              style={styles.finishButton}
            />
          )}
        </View>
      ) : null}
      {/* The one Standard sets and reps panel, shared with Your workout (stream 2). */}
      <StandardPanel visible={gear} onClose={() => setGear(false)} />
      {changing && index >= 0 ? (
        <ChangeExerciseSheet
          from={current}
          there={[...picks, ...getSwappedOut()]}
          onClose={() => setChanging(false)}
          onChange={(to) => {
            setChanging(false);
            changeInWorkout(current, to);
          }}
        />
      ) : null}
      {sheet ? <WorkoutSheet kind={sheet} exercise={current} onClose={closeSheet} /> : null}
    </View>
  );
}

/** Test-only buttons the shell check uses (check-shell clicks open-6 from screen 5). */
function TestButtons() {
  const today = useTodayWorkout();
  if (!showTestButtons) return null;
  const last = today.finished[0];
  return (
    <>
      {/* Test build only: what the last Finish saved, for scripts/check-workout.py. */}
      {last ? (
        <Text style={type.small} testID="test-last-finished">
          {last.exercises.map((item) => `${item.id}:${item.sets.filter((row) => row.done).length}/${item.sets.length}`).join(' ')}
        </Text>
      ) : null}
      <PlaceholderButton
      label={`Open ${screens.stats.number} ${screens.stats.name}`}
      testID={`open-${screens.stats.number}`}
      onPress={() => open(screens.stats.path)}
    />
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  body: { padding: spacing.lg, paddingBottom: spacing.xxl },
  bodyPhone: { paddingTop: spacing.sm },
  bodyWide: { padding: spacing.xl, paddingBottom: spacing.xxl },
  bodyWithFinish: { paddingBottom: 120 },
  stack: {
    gap: spacing.lg,
    width: '100%',
    maxWidth: 1180,
    alignSelf: 'center',
    // On the web the browser keeps up-and-down scrolling and leaves sideways drags to the swipe (GYM-349).
    ...Platform.select({ web: { touchAction: 'pan-y' } as object, default: {} }),
  },
  // Less space between the parts on a phone, so the sets sit higher (GYM-343).
  stackPhone: { gap: spacing.sm },
  strip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  // Narrow enough that Previous and Next stay on the same line on a phone (GYM-343, GYM-352).
  stripCount: { flexGrow: 1, flexBasis: 100, gap: spacing.xs },
  stripButtons: { flexDirection: 'row', gap: spacing.sm },
  dots: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.line },
  dotOn: { backgroundColor: colors.accent, width: 18 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  headerPicture: { width: 56, height: 56, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.surface },
  headerPictureImage: { width: '100%', height: '100%' },
  name: { ...type.title, flex: 1, minWidth: 0 },
  headingButtons: { flexDirection: 'row' },
  star: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
  chips: { gap: spacing.sm, paddingRight: spacing.lg },
  columns: { flexDirection: 'row', gap: spacing.lg, alignItems: 'flex-start' },
  column: { flex: 1, minWidth: 0, gap: spacing.lg },
  bodyWithLogBar: { paddingBottom: 120 + layout.logBarHeight },
  logBarSlot: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  finishSlotAboveLogBar: { bottom: layout.logBarHeight + spacing.md },
  finishSlot: { position: 'absolute', left: spacing.md, right: spacing.md, bottom: spacing.md },
  finishSlotWide: { position: 'absolute', right: spacing.xl, bottom: spacing.xl },
  finishButton: { minWidth: 220, shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
});

