/**
 * Picked for today (GYM-55, GYM-44, GYM-83) and How to do it (GYM-57, GYM-35).
 * A tile switches the whole page to that exercise and moves the Now marker.
 */

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';

import { stepsFor } from '@/exercises/steps';

import { sampleMistake, sampleSafety, sampleSteps, timeText } from './stand-in';
import { LinkButton, Section, styles as ui } from './ui';

export function TodayTiles({
  ids,
  names,
  current,
  doneCounts,
  onPick,
  onEdit,
  onAddMore,
}: {
  ids: string[];
  names: Record<string, string>;
  current: string;
  doneCounts: Record<string, string>;
  onPick: (id: string) => void;
  onEdit: () => void;
  onAddMore: () => void;
}) {
  return (
    <Section title="Picked for today" testID="today-tiles" right={<LinkButton label="Edit" testID="tiles-edit" onPress={onEdit} />}>
      <View style={styles.tiles}>
        {ids.map((id, index) => {
          const now = id === current;
          return (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityLabel={`${index + 1}. ${names[id]}${now ? ', now showing' : ''}. ${doneCounts[id]}`}
              accessibilityState={{ selected: now }}
              aria-current={now ? 'true' : undefined}
              testID={`tile-${id}`}
              onPress={() => onPick(id)}
              style={({ pressed }) => [styles.tile, now && styles.tileNow, pressed && ui.pressed]}>
              {now ? (
                <View style={styles.nowTag} testID="tile-now">
                  <Text style={styles.nowText}>Now</Text>
                </View>
              ) : null}
              <Text numberOfLines={2} style={type.bodyBold}>
                {names[id]}
              </Text>
              <Text style={type.small}>{doneCounts[id]}</Text>
            </Pressable>
          );
        })}
      </View>
      <LinkButton label="+ Add more exercises" testID="tiles-add-more" onPress={onAddMore} />
    </Section>
  );
}

export function HowTo({
  id,
  name,
  open,
  onToggle,
  onJump,
}: {
  id: string | undefined;
  name: string;
  open: boolean;
  onToggle: () => void;
  onJump: (seconds: number) => void;
}) {
  // The newer exercises have their own steps (GYM-417); the library's wait for the reviewed guide (GYM-35).
  const own = stepsFor(id)?.steps;
  const steps = own ?? sampleSteps;
  return (
    <View style={styles.how} testID="how-to">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`How to do it, ${name}, ${steps.length} steps`}
        accessibilityState={{ expanded: open }}
        aria-expanded={open}
        testID="how-to-bar"
        onPress={onToggle}
        style={({ pressed }) => [styles.howBar, pressed && ui.pressed]}>
        <View style={styles.howText}>
          <Text style={type.heading}>How to do it</Text>
          <Text numberOfLines={1} style={type.small}>
            {name} · {steps.length} steps
          </Text>
        </View>
        <Text style={styles.chevron}>{open ? '−' : '+'}</Text>
      </Pressable>
      {open ? (
        <View style={styles.steps} testID="how-to-steps">
          {own ? null : <Text style={type.label}>Sample steps until the reviewed guide is written (GYM-35)</Text>}
          {steps.map((step, index) => (
            <View key={index} style={styles.step}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Jump the animation to ${timeText(step.at)}`}
                testID={`how-to-time-${index + 1}`}
                onPress={() => onJump(step.at)}
                style={({ pressed }) => [styles.time, pressed && ui.pressed]}>
                <Text style={styles.timeText}>{timeText(step.at)}</Text>
              </Pressable>
              <Text style={[type.body, styles.stepText]}>
                {index + 1}. {step.text}
              </Text>
            </View>
          ))}
          {own ? null : (
            <Text style={type.body}>
              <Text style={type.bodyBold}>Common mistake: </Text>
              {sampleMistake}
            </Text>
          )}
          <Text style={type.body}>
            <Text style={type.bodyBold}>Safety: </Text>
            {sampleSafety}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tile: { flexGrow: 1, flexBasis: 140, minHeight: touchTarget + 24, gap: 2, padding: spacing.md, borderRadius: radius.md, borderWidth: 2, borderColor: colors.line, backgroundColor: colors.surfaceRaised },
  tileNow: { borderColor: colors.accent },
  nowTag: { alignSelf: 'flex-start', borderRadius: radius.sm, backgroundColor: colors.accent, paddingHorizontal: 6, paddingVertical: 1 },
  nowText: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.onAccent },
  how: { borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, overflow: 'hidden' },
  howBar: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg, minHeight: touchTarget + 16 },
  howText: { flex: 1, minWidth: 0 },
  chevron: { fontFamily: fonts.bodyBold, fontSize: 28, color: colors.accent },
  steps: { gap: spacing.md, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  step: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  time: { minWidth: touchTarget + 12, minHeight: touchTarget, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.surfaceRaised },
  timeText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.accent },
  stepText: { flex: 1, minWidth: 0, paddingTop: 10 },
});
