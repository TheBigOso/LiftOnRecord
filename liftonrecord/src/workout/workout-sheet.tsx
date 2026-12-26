/**
 * Coach and Stats as a sheet over the Exercise page during a workout (GYM-251, GYM-130).
 * The Exercise page stays mounted underneath, so closing the sheet returns exactly to it: the scroll
 * position, the open set and a running rest timer are all kept. On a phone the sheet fills the screen
 * over the bottom bar; on tablet and computer it is a side sheet at the right and the frame behind it is
 * dimmed and cannot be used. The frame is covered the one way the shell offers (useCoverFrame).
 * The only ways out are the sheet's own Close button, Escape and the phone's back button. Leaving the
 * Exercise page from inside the sheet (for example Go Pro) closes it first (SheetLeaveContext), and the
 * page losing focus closes it as a backstop.
 */

import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CoachScreen } from '@/coach/coach-screen';
import { Icon } from '@/components/icon';
import { colors, layout, radius, spacing, touchTarget, type } from '@/constants/theme';
import { useRestoreFocus } from '@/hooks/use-restore-focus';
import { useScreenSize } from '@/hooks/use-screen-size';
import { useCoverFrame } from '@/shell/frame-cover';
import { SheetLeaveContext } from '@/shell/sheet-leave';
import { StatsScreen } from '@/stats/stats-screen';

import { closeLabel, sheetTitles, sheetWidth, type WorkoutSheetKind } from './sheet-rules';

export type { WorkoutSheetKind } from './sheet-rules';

/** `exercise`: the exercise on the page; Stats opens on it when Stats has it. */
export function WorkoutSheet({ kind, exercise, onClose }: { kind: WorkoutSheetKind; exercise: string; onClose: () => void }) {
  const size = useScreenSize();
  const insets = useSafeAreaInsets();
  const phone = size === 'phone';
  useCoverFrame(true);
  useRestoreFocus(true);

  // The Exercise page losing focus (Go Pro, a menu line, Start workout) closes the sheet, so it never stays over another screen.
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);
  useFocusEffect(useCallback(() => () => closeRef.current(), []));

  const title = sheetTitles[kind];
  const width = sheetWidth(size, { tablet: layout.sideSheetWidth, desktop: layout.sideSheetWidthDesktop });
  return (
    <Modal transparent visible animationType={phone ? 'slide' : 'fade'} onRequestClose={onClose}>
      <View style={[styles.area, !phone && styles.areaWide]} testID="workout-sheet-area">
        <View
          accessibilityViewIsModal
          aria-modal
          role="dialog"
          aria-label={title}
          testID={`workout-sheet-${kind}`}
          style={[
            styles.sheet,
            phone ? { paddingTop: insets.top, paddingBottom: insets.bottom } : [styles.sheetWide, { width }],
          ]}>
          <View style={styles.header}>
            <Text accessibilityRole="header" style={[type.title, styles.title]}>
              {title}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={closeLabel(kind)}
              testID="workout-sheet-close"
              onPress={onClose}
              style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
              <Icon name="close" />
            </Pressable>
          </View>
          {/* Any button inside that moves to another screen closes the sheet first (Go Pro, Start workout). */}
          <SheetLeaveContext.Provider value={onClose}>
            <View style={styles.body}>{kind === 'coach' ? <CoachScreen inSheet /> : <StatsScreen inSheet focusExercise={exercise} />}</View>
          </SheetLeaveContext.Provider>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  // Fills the window: the web Modal's own box gives a flex child no height.
  area: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.background },
  // Tablet and computer: the dimmed frame shows at the left, the sheet sits at the right edge.
  areaWide: { backgroundColor: colors.scrim, flexDirection: 'row', justifyContent: 'flex-end' },
  sheet: { flex: 1, width: '100%', backgroundColor: colors.background },
  sheetWide: {
    flexGrow: 0,
    flexShrink: 1,
    flexBasis: 'auto',
    maxWidth: '100%',
    borderLeftWidth: 1,
    borderLeftColor: colors.line,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  title: { flex: 1, minWidth: 0 },
  close: {
    width: touchTarget,
    height: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.surfaceRaised,
  },
  pressed: { opacity: 0.7 },
  body: { flex: 1, minHeight: 0 },
});
