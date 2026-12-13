/**
 * Screen 7a, Weight class (GYM-71, GYM-152, GYM-130). A sheet over the Leaderboard: every class from 100 lb to 500 lb,
 * opening at the person's own class. Tick any number, Select all, Clear weight class, star classes, and a pinned bar
 * whose Confirm button says what it will do. Confirm carries the ticks back to the Leaderboard; Close changes nothing.
 * Stars are saved at once and never change the ranks.
 */

import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { colors, fonts, radius, spacing, textSize, touchTarget, type } from '@/constants/theme';
import { useScreenSize } from '@/hooks/use-screen-size';
import { useGoBack, useOpenGoPro } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { useSession } from '@/state/session';

import { shared, spaceKey } from './controls';
import { weightClasses } from './data';
import { LockedCard } from './locked-card';
import { getLeaderboard, setLeaderboard, toggledNumber, useLeaderboard, useMyClass } from './store';

/** "3 classes ticked: 190, 200, 210 lb". */
export function tickedLine(ticked: number[]): string {
  if (ticked.length === 0) return 'No class ticked: everyone is shown, whatever they weigh';
  if (ticked.length === weightClasses.length) return `All ${weightClasses.length} classes ticked: 100 to 500 lb`;
  const list = `${[...ticked].sort((a, b) => a - b).join(', ')} lb`;
  return ticked.length === 1 ? `1 class ticked: ${list}` : `${ticked.length} classes ticked: ${list}`;
}

/** "Confirm: show 3 classes", "Confirm: show 1 class", "Confirm: show everyone". */
export function confirmLabel(ticked: number[]): string {
  if (ticked.length === 0) return 'Confirm: show everyone';
  return ticked.length === 1 ? 'Confirm: show 1 class' : `Confirm: show ${ticked.length} classes`;
}

export function WeightClassScreen() {
  const session = useSession();
  const state = useLeaderboard();
  const size = useScreenSize();
  const insets = useSafeAreaInsets();
  const goBack = useGoBack();
  const openGoPro = useOpenGoPro();
  // The ticks are a draft until Confirm; the Leaderboard keeps its classes if the person closes.
  const [ticked, setTicked] = useState<number[]>(() => getLeaderboard().classes);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const scrolled = useRef(false);
  // A class number, 'log-weight' (server on, no weigh-in yet) or null (still reading).
  const myClass = useMyClass();
  const back = screens.weightClass.back;
  const wide = size !== 'phone';
  const pro = session.plan === 'pro';

  const confirm = () => {
    setLeaderboard({ classes: [...ticked].sort((a, b) => a - b), chooserOpen: false });
    goBack(back.path);
  };

  return (
    <View
      style={[styles.area, wide ? styles.areaWide : { paddingTop: insets.top, paddingBottom: insets.bottom }]}
      testID={`screen-${screens.weightClass.number}`}>
      <View style={[styles.sheet, wide && styles.sheetWide]} role="dialog" aria-label="Weight class">
        <View style={styles.header}>
          <Text accessibilityRole="header" style={[type.title, styles.title]}>
            Weight class
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close and go back to the leaderboard"
            testID="sheet-close"
            onPress={() => goBack(back.path)}
            style={({ pressed }) => [styles.close, pressed && shared.pressed]}>
            <Icon name="close" />
          </Pressable>
        </View>

        {!pro ? (
          // Free: weight classes are part of the Leaderboard, which is Pro (GYM-150).
          <View style={styles.lockedWrap}>
            <LockedCard
              testID="weight-class-locked"
              title="Unlock with Pro to see the Leaderboard"
              line="Weight classes are part of the Leaderboard, which comes with Pro."
              onGoPro={openGoPro}
            />
          </View>
        ) : (
          <>
            <Text style={type.small} testID="wc-help">
              Tick one class, several, or all of them. Clear weight class shows everyone, whatever they weigh. A star only marks
              a class you care about and does not change the ranks. The list opens at your own class.
            </Text>
            {myClass === 'log-weight' ? (
              <Text style={type.small} testID="wc-log-weight">
                Log your body weight in Profile to see which class is yours.
              </Text>
            ) : null}
            <View style={shared.wrapRow}>
              <SmallButton label="Select all" testID="wc-select-all" onPress={() => setTicked([...weightClasses])} />
              <SmallButton label="Clear weight class" testID="wc-clear" onPress={() => setTicked([])} />
            </View>
            <ScrollView ref={scroll} style={styles.list} contentContainerStyle={styles.listBody} testID="wc-list">
              {weightClasses.map((top) => {
                const on = ticked.includes(top);
                const star = state.starredClasses.includes(top);
                const toggle = () => setTicked(toggledNumber(ticked, top));
                return (
                  <View
                    key={top}
                    style={[styles.row, on && styles.rowOn]}
                    testID={`wc-item-${top}`}
                    onLayout={
                      top === myClass
                        ? (event) => {
                            if (scrolled.current) return;
                            scrolled.current = true;
                            const y = Math.max(0, event.nativeEvent.layout.y - 2 * 56);
                            requestAnimationFrame(() => scroll.current?.scrollTo({ y, animated: false }));
                          }
                        : undefined
                    }>
                    <Pressable
                      accessibilityRole="checkbox"
                      accessibilityLabel={`Show the ${top} lb class${top === myClass ? ', yours' : ''}`}
                      accessibilityState={{ checked: on }}
                      aria-checked={on}
                      testID={`wc-row-${top}`}
                      onPress={toggle}
                      {...spaceKey(toggle)}
                      style={({ pressed }) => [styles.tickArea, pressed && shared.pressed]}>
                      <View style={[styles.box, on && styles.boxOn]}>{on ? <Text style={styles.tick}>✓</Text> : null}</View>
                      <Text style={type.bodyBold}>{top} lb</Text>
                      {top === myClass ? <Text style={styles.yours}>(yours)</Text> : null}
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Star the ${top} lb class`}
                      accessibilityState={{ selected: star }}
                      aria-pressed={star}
                      testID={`wc-star-${top}`}
                      onPress={() => setLeaderboard({ starredClasses: toggledNumber(getLeaderboard().starredClasses, top) })}
                      style={({ pressed }) => [styles.star, pressed && shared.pressed]}>
                      <Icon name="star" size={22} color={star ? colors.accent : colors.textMuted} />
                    </Pressable>
                  </View>
                );
              })}
            </ScrollView>
            <View style={styles.bar} testID="wc-bar">
              <Text accessibilityLiveRegion="polite" style={styles.barText} testID="wc-ticked">
                {tickedLine(ticked)}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={confirmLabel(ticked)}
                testID="wc-confirm"
                onPress={confirm}
                style={({ pressed }) => [styles.confirm, pressed && shared.pressed]}>
                <Text style={styles.confirmText}>{confirmLabel(ticked)}</Text>
              </Pressable>
            </View>
          </>
        )}
      </View>
    </View>
  );
}

function SmallButton({ label, testID, onPress }: { label: string; testID: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [styles.small, pressed && shared.pressed]}>
      <Text style={styles.smallText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  area: { flex: 1, backgroundColor: colors.background },
  areaWide: { alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  sheet: { flex: 1, width: '100%', padding: spacing.lg, gap: spacing.md, backgroundColor: colors.background },
  sheetWide: {
    flex: 1,
    maxWidth: 560,
    maxHeight: 820,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.line,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  title: { flex: 1, minWidth: 0 },
  close: {
    width: touchTarget,
    height: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.surfaceRaised,
  },
  lockedWrap: { flex: 1, justifyContent: 'center' },
  small: {
    minHeight: touchTarget,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
  },
  smallText: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.text },
  list: { flex: 1, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line },
  listBody: { paddingVertical: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 56, paddingHorizontal: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.line },
  rowOn: { backgroundColor: colors.accentSoft },
  tickArea: { flex: 1, minWidth: 0, minHeight: touchTarget + 8, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.xs },
  box: {
    width: 24,
    height: 24,
    borderRadius: radius.sm - 2,
    borderWidth: 2,
    borderColor: colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  tick: { color: colors.onAccent, fontSize: 16, lineHeight: 18 },
  yours: { fontFamily: fonts.bodySemiBold, fontSize: textSize.body, color: colors.accent },
  star: { width: touchTarget + 4, height: touchTarget + 4, alignItems: 'center', justifyContent: 'center' },
  bar: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: '#141414',
    borderWidth: 1,
    borderColor: 'rgba(255,122,26,0.55)',
  },
  barText: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: '#FFA35C' },
  confirm: { minHeight: 52, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.accent, paddingHorizontal: spacing.lg },
  confirmText: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.onAccent, textAlign: 'center' },
});
