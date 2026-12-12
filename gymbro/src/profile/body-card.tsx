/**
 * Profile, Body (GYM-66, GYM-165, GYM-166, GYM-202): units, height, body weight and its trend chart,
 * and the Workout settings link.
 * Height saves three ways: the Save button, leaving the box, and leaving the page (GYM-165).
 * A height that cannot be saved on leaving goes back to the last saved one with a message.
 * The weight unit is today's workout `units`, so the Workout and Stats screens follow it (GYM-202).
 */

import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { NumberDoneBar, numberDoneIds } from '@/components/number-done-bar';
import { TextField } from '@/components/text-field';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { open } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { useSession } from '@/state/session';
import { setTodayWorkout, useTodayWorkout } from '@/state/today-workout';

import { weighInQuestion } from '../numbers/trusted';

import { addWeighIn, getProfile, setHeight, useProfile } from './store';
import { Card, Choice, Message, SmallButton, shared } from './ui';
import {
  dayText,
  heightMessage,
  heightText,
  parseHeight,
  parseWeight,
  today,
  unusualWeightMessage,
  weightMessage,
  weightUnusual,
  weightText,
  weightValue,
  type Units,
  type Weight,
} from './units';

type Note = { text: string; warn: boolean };

/** Saves a typed height, or says why not. `leaving` puts the box back to the saved height when it cannot save. */
function commitHeight(draft: string, units: Units, leaving: boolean): { draft: string; note: Note | null } {
  const saved = heightText(getProfile().height, units);
  if (draft.trim() === saved) return { draft: saved, note: leaving ? null : { text: 'Height saved.', warn: false } };
  const height = parseHeight(draft, units);
  if (!height) return { draft: leaving ? saved : draft, note: { text: heightMessage(units), warn: true } };
  setHeight(height);
  return { draft: heightText(height, units), note: { text: 'Height saved.', warn: false } };
}

function Trend({ units }: { units: Units }) {
  const { weighIns } = useProfile();
  const points = weighIns.slice(-12);
  if (points.length === 0) {
    return (
      <Text style={type.small} testID="trend-empty">
        No weigh-ins yet. Log your weight to start the chart.
      </Text>
    );
  }
  const values = points.map((point) => weightValue(point.weight, units));
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const first = values[0];
  const last = values[values.length - 1];
  const change = Math.round((last - first) * 10) / 10;
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Body weight trend: ${points.length} weigh-ins from ${dayText(points[0].day)} to ${dayText(points[points.length - 1].day)}, ${change >= 0 ? 'up' : 'down'} ${Math.abs(change)} ${units}.`}
      style={styles.chart}
      testID="trend-chart">
      <View style={styles.chartScale}>
        <Text style={type.label}>{Math.round(max * 10) / 10}</Text>
        <Text style={type.label}>{Math.round(min * 10) / 10}</Text>
      </View>
      <View style={styles.plot}>
        {values.map((value, i) => (
          <View key={i} style={styles.column} testID="trend-point">
            <View style={[styles.stem, { height: `${12 + ((value - min) / span) * 76}%` }]}>
              <View style={styles.dot} />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

export function BodyCard() {
  const session = useSession();
  const profile = useProfile();
  const { units } = useTodayWorkout();
  const [height, setHeight] = useState(heightText(profile.height, units));
  const [heightNote, setHeightNote] = useState<Note | null>(null);
  const [weight, setWeight] = useState('');
  const [weightNote, setWeightNote] = useState<Note | null>(null);
  const [unusual, setUnusual] = useState(false);
  // A weigh-in more than 15 percent off the last one waits here for Save anyway or Fix it (GYM-917).
  const [oddWeight, setOddWeight] = useState<{ weight: Weight; question: string } | null>(null);

  // Leaving the page saves a changed height, or puts it back (GYM-165).
  const draftRef = useRef({ height, units });
  useEffect(() => {
    draftRef.current = { height, units };
  }, [height, units]);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useFocusEffect(
    useCallback(
      () => () => {
        if (blurTimer.current) clearTimeout(blurTimer.current);
        blurTimer.current = null;
        const { height: draft, units: u } = draftRef.current;
        const result = commitHeight(draft, u, true);
        setHeight(result.draft);
        if (result.note?.warn) setHeightNote(result.note);
      },
      []
    )
  );

  const pickUnits = (next: Units) => {
    if (next === units) return;
    setTodayWorkout({ units: next });
    setHeight(heightText(getProfile().height, next));
    setHeightNote(null);
    setWeight('');
    setWeightNote(null);
    setUnusual(false);
    setOddWeight(null);
  };

  const saveWeight = (parsed: Weight) => {
    setOddWeight(null);
    setUnusual(weightUnusual(parsed));
    const day = today();
    addWeighIn(day, parsed);
    setWeight('');
    setWeightNote({ text: `Logged ${weightText(parsed, units)} for ${dayText(day)}.`, warn: false });
  };

  const logWeight = () => {
    const parsed = parseWeight(weight, units);
    setUnusual(false);
    setOddWeight(null);
    if (!parsed) return setWeightNote({ text: weightMessage, warn: true });
    // Ask first when it is more than 15 percent off the last weigh-in, like 7.8 after 78 (GYM-917).
    const { weighIns } = getProfile();
    const last = weighIns[weighIns.length - 1];
    const question = last ? weighInQuestion(weightValue(last.weight, units), parsed.value, units) : null;
    if (question) {
      setWeightNote(null);
      setOddWeight({ weight: parsed, question });
      return;
    }
    saveWeight(parsed);
  };

  const latest = profile.weighIns[profile.weighIns.length - 1];

  return (
    <Card title="Body" testID="card-body">
      <Text style={type.label}>Units</Text>
      <Choice
        label="Units"
        testID="units"
        value={units}
        onChange={pickUnits}
        options={[
          { key: 'lb', label: 'lb, ft' },
          { key: 'kg', label: 'kg, cm' },
        ]}
      />
      <View style={styles.inline}>
        <View style={shared.grow}>
          <TextField
            label={units === 'lb' ? 'Height (ft and in, for example 5 ft 11.5)' : 'Height (cm, for example 180.5)'}
            value={height}
            onChangeText={setHeight}
            onBlur={() => {
              // A short wait, so pressing Save right after the box is handled by Save alone.
              if (blurTimer.current) clearTimeout(blurTimer.current);
              blurTimer.current = setTimeout(() => {
                blurTimer.current = null;
                const result = commitHeight(draftRef.current.height, draftRef.current.units, true);
                setHeight(result.draft);
                setHeightNote(result.note);
              }, 200);
            }}
            testID="height-box"
          />
        </View>
        <SmallButton
          label="Save"
          accessibilityLabel="Save height"
          testID="save-height"
          style={styles.inlineButton}
          onPress={() => {
            if (blurTimer.current) clearTimeout(blurTimer.current);
            blurTimer.current = null;
            const result = commitHeight(height, units, false);
            setHeight(result.draft);
            setHeightNote(result.note);
          }}
        />
      </View>
      <Message text={heightNote?.text ?? ''} tone={heightNote?.warn ? 'warn' : 'info'} testID="height-message" />
      <View style={styles.inline}>
        <View style={shared.grow}>
          <TextField
            label={`Body weight today (${units})`}
            value={weight}
            onChangeText={(text) => {
              setWeight(text);
              setOddWeight(null);
            }}
            keyboardType="decimal-pad"
            inputMode="decimal"
            returnKeyType="done"
            inputAccessoryViewID={numberDoneIds.body}
            placeholder={units === 'lb' ? 'For example 205.5' : 'For example 93.2'}
            onSubmitEditing={logWeight}
            testID="weight-box"
          />
        </View>
        <SmallButton label="Log weight" primary testID="log-weight" style={styles.inlineButton} onPress={logWeight} />
      </View>
      <NumberDoneBar id={numberDoneIds.body} />
      <Message text={weightNote?.text ?? ''} tone={weightNote?.warn ? 'warn' : 'info'} testID="weight-message" />
      {oddWeight ? (
        <View style={styles.ask} testID="weight-odd-jump">
          <Message text={oddWeight.question} tone="warn" testID="weight-odd-jump-question" />
          <View style={styles.askButtons}>
            <SmallButton
              label="Save anyway"
              accessibilityLabel={`Save ${weightText(oddWeight.weight, units)} anyway`}
              testID="weight-odd-jump-save"
              style={styles.askButton}
              onPress={() => saveWeight(oddWeight.weight)}
            />
            <SmallButton
              label="Fix it"
              primary
              accessibilityLabel="Fix the weight before saving"
              testID="weight-odd-jump-fix"
              style={styles.askButton}
              onPress={() => {
                setOddWeight(null);
                setWeightNote({ text: 'Not logged. Fix the number and press Log weight.', warn: false });
              }}
            />
          </View>
        </View>
      ) : null}
      <Message text={unusual ? unusualWeightMessage : ''} tone="warn" testID="weight-unusual" />
      <Text style={type.bodyBold} testID="latest-weigh-in">
        {latest ? `Latest weigh-in: ${weightText(latest.weight, units)} on ${dayText(latest.day)}` : 'No weigh-ins yet'}
      </Text>
      <Trend units={units} />
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`Workout settings. Goal: ${session.goal}. Opens Workout settings.`}
        testID="workout-settings-link"
        onPress={() => open(screens.workoutSettings.path)}
        style={({ pressed }) => [styles.link, pressed && { opacity: 0.7 }]}>
        <Icon name="gear" size={22} color={colors.accent} />
        <View style={shared.grow}>
          <Text style={type.bodyBold}>Workout settings</Text>
          <Text style={type.small} testID="workout-settings-goal">
            Goal: {session.goal}
          </Text>
        </View>
        <Text style={styles.chevron}>{'>'}</Text>
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  inline: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  inlineButton: { minHeight: 52, minWidth: 72 },
  ask: { gap: spacing.sm },
  askButtons: { flexDirection: 'row', gap: spacing.sm },
  askButton: { flex: 1, minHeight: 48 },
  chart: { flexDirection: 'row', height: 132, gap: spacing.sm, paddingTop: spacing.xs },
  chartScale: { justifyContent: 'space-between', paddingVertical: 2 },
  plot: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    borderLeftWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 4,
  },
  column: { flex: 1, minWidth: 0, height: '100%', justifyContent: 'flex-end', alignItems: 'center' },
  stem: { width: 2, backgroundColor: colors.accentSoft, alignItems: 'center' },
  dot: { width: 10, height: 10, marginTop: -5, borderRadius: radius.full, backgroundColor: colors.accent },
  link: {
    minHeight: touchTarget + 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
  },
  chevron: { fontFamily: fonts.bodyBold, fontSize: 18, color: colors.textMuted },
});
