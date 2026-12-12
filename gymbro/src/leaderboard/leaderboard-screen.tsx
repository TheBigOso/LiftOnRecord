/**
 * Screen 7, Leaderboard (GYM-67, GYM-68, GYM-150, GYM-191, GYM-148, GYM-149, GYM-78).
 * Pro: who and what to compare, the time range, the ranked list, who sees you here, the weight class and the
 * plain words sentence. Free: only the locked card. Ranks come from stand-in lifters (./data.ts) with the server
 * switch off, and from the server's leaderboard() call with it on (./store.ts useRanking).
 */

import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing, textSize, touchTarget, type } from '@/constants/theme';
import { useScreenSize } from '@/hooks/use-screen-size';
import { standInNames } from '@/home/history';
import { exerciseById } from '@/pick/library';
import { Dropdown } from '@/pick/dropdown';
import { href, screens } from '@/shell/routes';
import { open, useGoBack, useGoTo, useOpenGoPro } from '@/shell/navigate';
import { useSession } from '@/state/session';
import { useTodayWorkout } from '@/state/today-workout';

import { Chip, LinkButton, Section, SwitchRow, shared } from './controls';
import { ageGroups, classesText, summarySentence, weightClasses, type Scope } from './data';
import { ExercisePicker } from './exercise-picker';
import { LockedCard } from './locked-card';
import { RankedList } from './ranked-list';
import { openCoach } from '@/coach/actions';

import { applyOpeningSort, compareOn, setLeaderboard, setMyPrivacy, tapHeading, toggledNumber, useLeaderboard, useMyClass, useMyPrivacy, useRanking } from './store';
import { TimeRange } from './time-range';

/** Where Stats sends the person after a finished workout (GYM-78, GYM-145). */
export const leaderboardAfterWorkoutPath = `${screens.leaderboard.path}?after=workout`;

/** For Stats: open the Leaderboard as the next step after a finished workout. */
export function openLeaderboardAfterWorkout() {
  setLeaderboard({ afterWorkout: true });
  router.navigate(href(leaderboardAfterWorkoutPath));
}

export function LeaderboardScreen() {
  const session = useSession();
  const state = useLeaderboard();
  const size = useScreenSize();
  const goTo = useGoTo();
  const goBack = useGoBack();
  const openGoPro = useOpenGoPro();
  const params = useLocalSearchParams<{ after?: string }>();
  const [picking, setPicking] = useState(false);
  // Going to 7a keeps the finished workout links; leaving for anywhere else ends them.
  const toSheetRef = useRef(false);

  useEffect(() => {
    if (params.after === 'workout') setLeaderboard({ afterWorkout: true });
  }, [params.after]);
  useFocusEffect(
    useCallback(() => {
      toSheetRef.current = false;
      applyOpeningSort();
      return () => {
        if (!toSheetRef.current) setLeaderboard({ afterWorkout: false });
      };
    }, [])
  );

  const after = state.afterWorkout;
  const leave = (path: string, back = false) => {
    setLeaderboard({ afterWorkout: false });
    if (back) goBack(path);
    else goTo(path);
  };

  if (session.plan !== 'pro') {
    // Free: the locked card only. No ranks, no own row, no controls (GYM-150).
    return (
      <ScrollView style={styles.root} contentContainerStyle={styles.lockedBody} testID={`screen-${screens.leaderboard.number}`}>
        <LockedCard onGoPro={openGoPro} onDone={after ? () => leave(screens.home.path) : undefined} />
      </ScrollView>
    );
  }

  return <ProBoard size={size} after={after} picking={picking} setPicking={setPicking} onOpenSheet={() => (toSheetRef.current = true)} leave={leave} />;
}

function ProBoard({
  size,
  after,
  picking,
  setPicking,
  onOpenSheet,
  leave,
}: {
  size: 'phone' | 'tablet' | 'desktop';
  after: boolean;
  picking: boolean;
  setPicking: (open: boolean) => void;
  onOpenSheet: () => void;
  leave: (path: string, back?: boolean) => void;
}) {
  const session = useSession();
  const { units } = useTodayWorkout();
  const state = useLeaderboard();
  const goTo = useGoTo();
  const privacy = useMyPrivacy();
  // Stand-in ranks with the switch off; the server's leaderboard() answer with it on.
  const ranking = useRanking(state, privacy, session.profileName, session.plan);
  // A class number, 'log-weight' (server on, no weigh-in yet) or null (still reading).
  const myClass = useMyClass();

  // Compare on buttons: All exercises, the starred exercises, then any picked from the sheet.
  const starred = session.starredExercises.filter((id) => exerciseById(id));
  const buttons = [...starred, ...state.added.filter((id) => !starred.includes(id))];
  if (state.exercise !== 'all' && !buttons.includes(state.exercise)) buttons.push(state.exercise);
  const nameOf = (id: string) => exerciseById(id)?.name ?? standInNames[id] ?? id;

  const setScope = (scope: Scope) => setLeaderboard({ scope });

  const compare = (
    <Section title="Who and what to compare" testID="compare-section">
      <View style={shared.wrapRow}>
        <Chip label="Friends" on={state.scope === 'friends'} testID="scope-friends" onPress={() => setScope('friends')} />
        <Chip label="World" on={state.scope === 'world'} testID="scope-world" onPress={() => setScope('world')} />
      </View>
      {state.scope === 'world' ? (
        <View style={styles.dropdown}>
          <Dropdown
            label="Age group"
            testID="age-group"
            value={state.ageGroup}
            options={[{ key: 'all', label: 'All ages' }, ...ageGroups.map((group) => ({ key: group.key, label: group.label }))]}
            onChange={(key) => setLeaderboard({ ageGroup: key })}
          />
        </View>
      ) : null}
      <Text style={type.label}>Compare on</Text>
      <View style={shared.wrapRow} testID="compare-buttons">
        <Chip label="All exercises" on={state.exercise === 'all'} testID="compare-all" onPress={() => setLeaderboard({ exercise: 'all' })} />
        {buttons.map((id) => (
          <Chip key={id} label={nameOf(id)} on={state.exercise === id} testID={`compare-${id}`} onPress={() => setLeaderboard({ exercise: id })} />
        ))}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Pick an exercise"
        accessibilityHint="Opens a search box and a list of every exercise"
        testID="pick-exercise"
        onPress={() => setPicking(true)}
        style={({ pressed }) => [styles.pickButton, pressed && shared.pressed]}>
        <Text style={styles.pickText}>+ Pick an exercise</Text>
      </Pressable>
    </Section>
  );

  const time = (
    <Section title="Time range" testID="time-section">
      <TimeRange value={state.rangeIndex} onChange={(rangeIndex) => setLeaderboard({ rangeIndex })} />
    </Section>
  );

  const list = (
    <Section title="Ranks" testID="ranks-section">
      {state.liveError ? (
        <Text style={type.small} testID="ranks-error">
          {state.liveError}
        </Text>
      ) : null}
      <RankedList ranking={ranking} showRatio={state.exercise !== 'all'} direction={state.direction} units={units} onHeading={tapHeading} />
    </Section>
  );

  const privacySection = (
    <Section title="Who sees you here" testID="privacy-section">
      <SwitchRow
        label="Show me to the whole world"
        hint={privacy.world ? 'Everyone sees your name, tag and how much you lifted.' : 'Only you see your row.'}
        on={privacy.world}
        testID="privacy-world"
        onChange={(world) => setMyPrivacy({ world })}
      />
      <SwitchRow
        label="Show me in weight class rankings"
        hint={privacy.inClasses ? 'You show in weight class rankings.' : 'You only show in the everyone ranking.'}
        on={privacy.inClasses}
        testID="privacy-classes"
        onChange={(inClasses) => setMyPrivacy({ inClasses })}
      />
      <SwitchRow
        label="Show my lift ÷ body weight"
        hint={privacy.showRatio ? 'Others see your ratio.' : 'Others see how much you lifted and a dash for the ratio.'}
        on={privacy.showRatio}
        testID="privacy-ratio"
        onChange={(showRatio) => setMyPrivacy({ showRatio })}
      />
      <LinkButton label="All privacy settings" testID="privacy-link" onPress={() => goTo(screens.profile.path)} />
    </Section>
  );

  const classes = (
    <Section title="Weight class" testID="class-section">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Choose weight classes. Chosen now: ${classesText(state.classes)}`}
        accessibilityState={{ expanded: state.chooserOpen }}
        aria-expanded={state.chooserOpen}
        testID="class-box"
        onPress={() => setLeaderboard({ chooserOpen: !state.chooserOpen })}
        style={({ pressed }) => [styles.classBox, state.chooserOpen && styles.classBoxOpen, pressed && shared.pressed]}>
        <View style={styles.classBoxText}>
          <Text style={type.label}>Weight classes</Text>
          <Text style={type.bodyBold} testID="class-box-text">
            {classesText(state.classes)}
          </Text>
        </View>
        <Text style={styles.caret}>{state.chooserOpen ? '▲' : '▼'}</Text>
      </Pressable>
      {state.chooserOpen ? (
        <View style={styles.chooser} testID="class-chooser">
          <View style={shared.wrapRow}>
            {weightClasses.map((top) => (
              <Chip
                key={top}
                label={`${top}`}
                accessibilityLabel={`${top} lb class${top === myClass ? ', yours' : ''}`}
                mark={top === myClass ? 'yours' : undefined}
                on={state.classes.includes(top)}
                testID={`class-${top}`}
                onPress={() => setLeaderboard({ classes: toggledNumber(state.classes, top) })}
              />
            ))}
          </View>
          <Chip label="Done" on={false} testID="class-done" onPress={() => setLeaderboard({ chooserOpen: false })} />
        </View>
      ) : null}
      {myClass === 'log-weight' ? (
        <View style={styles.logWeight} testID="class-log-weight">
          <Text style={type.small}>Log your body weight in Profile to see your weight class.</Text>
          <LinkButton label="Log body weight in Profile" testID="class-log-weight-open" onPress={() => goTo(screens.profile.path)} />
        </View>
      ) : null}
      <View style={styles.classActions}>
        <Chip label="Clear weight class" on={false} testID="clear-classes" onPress={() => setLeaderboard({ classes: [] })} />
        <LinkButton
          label="Open the full weight class list"
          testID={`open-${screens.weightClass.number}`}
          onPress={() => {
            onOpenSheet();
            open(screens.weightClass.path);
          }}
        />
      </View>
    </Section>
  );

  const summary = (
    <View style={styles.summary} testID="summary">
      <Text style={type.small} testID="summary-text">
        {summarySentence(state, ranking.sort, privacy)}
      </Text>
      {after ? (
        <View style={styles.afterLinks}>
          <LinkButton label="Finish" testID="finish-workout" onPress={() => leave(screens.home.path)} />
          <LinkButton
            label="Ask the AI coach"
            testID="ask-coach"
            onPress={() => {
              // Ask AI for a critique (GYM-78): the coach opens with the critique of the workout just done.
              setLeaderboard({ afterWorkout: false });
              openCoach({ critique: true });
            }}
          />
        </View>
      ) : null}
    </View>
  );

  const back = after ? (
    <LinkButton label="‹ Back to Stats" testID="back-to-stats" onPress={() => leave(screens.stats.path, true)} />
  ) : null;

  const picker = (
    <ExercisePicker
      visible={picking}
      current={state.exercise}
      starred={starred}
      recent={session.history.map((entry) => entry.id)}
      onClose={() => setPicking(false)}
      onPick={(id) => {
        setPicking(false);
        compareOn(id, starred);
      }}
    />
  );

  if (size === 'desktop') {
    return (
      <View style={styles.root} testID={`screen-${screens.leaderboard.number}`}>
        <ScrollView contentContainerStyle={[styles.body, styles.bodyWide]}>
          {back}
          <View style={styles.columns}>
            <View style={styles.side}>
              {compare}
              {time}
              {classes}
              {privacySection}
            </View>
            <View style={styles.mainColumn}>
              {list}
              {summary}
            </View>
          </View>
        </ScrollView>
        {picker}
      </View>
    );
  }

  return (
    <View style={styles.root} testID={`screen-${screens.leaderboard.number}`}>
      <ScrollView contentContainerStyle={[styles.body, size === 'tablet' && styles.bodyWide]}>
        <View style={styles.stack}>
          {back}
          {compare}
          {time}
          {list}
          {privacySection}
          {classes}
          {summary}
        </View>
      </ScrollView>
      {picker}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  lockedBody: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg },
  body: { padding: spacing.md, paddingBottom: spacing.xxl, gap: spacing.lg },
  bodyWide: { padding: spacing.xl },
  stack: { gap: spacing.lg, width: '100%', maxWidth: 760, alignSelf: 'center' },
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xl },
  side: { width: 380, gap: spacing.lg },
  mainColumn: { flex: 1, minWidth: 0, gap: spacing.lg },
  dropdown: { flexDirection: 'row', maxWidth: 320 },
  pickButton: {
    minHeight: touchTarget,
    alignSelf: 'flex-start',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.accent,
  },
  pickText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.accent },
  classBox: {
    minHeight: touchTarget + 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
  },
  classBoxOpen: { borderColor: colors.accent },
  classBoxText: { flex: 1, minWidth: 0, gap: 2 },
  caret: { fontSize: textSize.label, color: colors.textMuted },
  chooser: { gap: spacing.md },
  classActions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md },
  logWeight: { gap: spacing.xs },
  summary: { gap: spacing.sm, paddingHorizontal: spacing.xs },
  afterLinks: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xl },
});
