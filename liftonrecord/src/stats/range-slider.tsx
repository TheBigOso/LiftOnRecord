/**
 * The shared time range slider (GYM-65, GYM-98, GYM-65.5): eleven stops from 1 day to 5 years, the same on the
 * Stats page, the Exercise page's Your stats and the Leaderboard.
 * Slide along the track, tap a stop, or use the arrow keys. The word beside it says the range.
 * Plain react-native views, no slider library.
 */

import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type GestureResponderEvent } from 'react-native';

import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';

import { rangeStops } from './data';

const last = rangeStops.length - 1;

function keyProps(value: number, onChange: (next: number) => void) {
  if (Platform.OS !== 'web') return {};
  return {
    onKeyDown: (event: unknown) => {
      const key = event as { key: string; preventDefault: () => void };
      const next =
        key.key === 'ArrowRight' || key.key === 'ArrowUp'
          ? value + 1
          : key.key === 'ArrowLeft' || key.key === 'ArrowDown'
            ? value - 1
            : key.key === 'Home'
              ? 0
              : key.key === 'End'
                ? last
                : null;
      if (next === null) return;
      key.preventDefault();
      onChange(Math.max(0, Math.min(last, next)));
    },
  };
}

/** The test ids of one slider. The Stats page keeps its own; the Exercise page and the Leaderboard use the range ones. */
export type RangeSliderIds = { wrap: string; word: string; track: string; stop: string };

const statsIds: RangeSliderIds = { wrap: 'stats-range', word: 'stats-range-word', track: 'stats-range-track', stop: 'stats-stop' };
/** The Leaderboard's ids, also used by the Exercise page's Your stats (GYM-65.5). */
export const rangeIds: RangeSliderIds = { wrap: 'range', word: 'range-label', track: 'range-slider', stop: 'range' };

export function RangeSlider({
  value,
  onChange,
  rangeWord,
  valueText,
  ids = statsIds,
  heading = 'Time range',
}: {
  value: number;
  onChange: (next: number) => void;
  /** "Today", "Last 7 days"; for an older workout the first stop reads "That day". */
  rangeWord: string;
  /** What a screen reader hears as the slider's value; the range word unless given. */
  valueText?: string;
  ids?: RangeSliderIds;
  /** The small label above the track; empty where the card around it already says "Time range" (Leaderboard). */
  heading?: string;
}) {
  const [width, setWidth] = useState(0);
  const left = useRef(0);
  const pickAt = (x: number) => {
    if (width <= 0) return;
    const next = Math.round((Math.max(0, Math.min(width, x)) / width) * last);
    if (next !== value) onChange(next);
  };
  // The latest pick, for the window listeners of a drag in progress.
  const pickRef = useRef(pickAt);
  useEffect(() => {
    pickRef.current = pickAt;
  });
  /**
   * On the web a drag is followed on the whole window, so letting go outside the track ends it cleanly and the next
   * drag starts fresh (GYM-68). On a phone the responder system does the same; the track's insides take no touches,
   * so locationX is measured from the track.
   */
  const drag =
    Platform.OS === 'web'
      ? {
          onPointerDown: (event: { clientX: number; button?: number; currentTarget: unknown; preventDefault: () => void }) => {
            if (event.button !== undefined && event.button !== 0) return;
            event.preventDefault();
            left.current = (event.currentTarget as HTMLElement).getBoundingClientRect().left;
            pickRef.current(event.clientX - left.current);
            const move = (e: PointerEvent) => pickRef.current(e.clientX - left.current);
            const end = () => {
              window.removeEventListener('pointermove', move);
              window.removeEventListener('pointerup', end);
              window.removeEventListener('pointercancel', end);
            };
            window.addEventListener('pointermove', move);
            window.addEventListener('pointerup', end);
            window.addEventListener('pointercancel', end);
          },
        }
      : {
          onStartShouldSetResponder: () => true,
          onMoveShouldSetResponder: () => true,
          onResponderTerminationRequest: () => false,
          onResponderGrant: (event: GestureResponderEvent) => pickAt(event.nativeEvent.locationX),
          onResponderMove: (event: GestureResponderEvent) => pickAt(event.nativeEvent.locationX),
        };
  const percent = (value / last) * 100;
  const spokenValue = valueText ?? rangeWord;
  return (
    <View style={styles.wrap} testID={ids.wrap}>
      <View style={styles.head}>
        {heading ? <Text style={type.label}>{heading}</Text> : null}
        <Text style={styles.word} testID={ids.word} accessibilityLiveRegion="polite">
          {rangeWord}
        </Text>
      </View>
      <View
        role="slider"
        accessibilityRole="adjustable"
        accessibilityLabel="Time range"
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={value}
        aria-valuetext={spokenValue}
        accessibilityValue={{ min: 0, max: last, now: value, text: spokenValue }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(event) => onChange(Math.max(0, Math.min(last, value + (event.nativeEvent.actionName === 'increment' ? 1 : -1))))}
        focusable
        tabIndex={0}
        testID={ids.track}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        {...(drag as object)}
        {...(keyProps(value, onChange) as object)}
        style={styles.track}>
        <View pointerEvents="none" style={styles.rail} />
        <View pointerEvents="none" style={[styles.fill, { width: `${percent}%` }]} />
        <View pointerEvents="none" style={[styles.thumb, { left: `${percent}%` }]} />
      </View>
      <View style={styles.stops}>
        {rangeStops.map((stop, index) => {
          const on = index === value;
          return (
            <Pressable
              key={stop.short}
              accessibilityRole="button"
              accessibilityLabel={index === 0 && index === value ? rangeWord : stop.spoken}
              accessibilityState={{ selected: on }}
              aria-pressed={on}
              testID={`${ids.stop}-${stop.short}`}
              onPress={() => onChange(index)}
              style={({ pressed }) => [styles.stop, on && styles.stopOn, pressed && styles.pressed]}>
              <Text style={[styles.stopText, on && styles.stopTextOn]}>{stop.short}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const THUMB = 24;

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  head: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: spacing.sm },
  word: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.accent },
  track: { height: touchTarget, justifyContent: 'center', marginHorizontal: THUMB / 2, cursor: 'pointer', touchAction: 'none', userSelect: 'none' } as object,
  rail: { position: 'absolute', left: 0, right: 0, height: 6, borderRadius: radius.full, backgroundColor: colors.line },
  fill: { position: 'absolute', left: 0, height: 6, borderRadius: radius.full, backgroundColor: colors.accent },
  thumb: {
    position: 'absolute',
    width: THUMB,
    height: THUMB,
    marginLeft: -THUMB / 2,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
    borderWidth: 3,
    borderColor: colors.text,
  },
  stops: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  stop: {
    flexGrow: 1,
    flexBasis: 44,
    minWidth: touchTarget,
    minHeight: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  stopOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  stopText: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.text },
  stopTextOn: { fontFamily: fonts.bodyBold, color: colors.onAccent },
  pressed: { opacity: 0.7 },
});
