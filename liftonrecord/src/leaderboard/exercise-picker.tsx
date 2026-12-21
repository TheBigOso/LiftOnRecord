/**
 * The Leaderboard "Pick an exercise" sheet (GYM-132, GYM-130, GYM-68): a Close button, a search box and one list of the
 * whole library, nothing else. A sheet from the bottom on a phone, a centred pop-up on tablet and desktop.
 * Tapping a row closes it and compares on that exercise. Close changes nothing.
 * Order (GYM-21, kept until Ryan says otherwise): the current pick first and ticked, then starred, then recent, then A to Z.
 */

import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useRestoreFocus } from '@/hooks/use-restore-focus';
import { Icon } from '@/components/icon';
import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';
import { useScreenSize } from '@/hooks/use-screen-size';
import { muscleGroups } from '@/home/groups';
import { exercisesIn, exerciseById, type Exercise } from '@/pick/library';
import { useCoverFrame } from '@/shell/frame-cover';

import { shared } from './controls';

export function ExercisePicker({
  visible,
  current,
  starred,
  recent,
  onClose,
  onPick,
}: {
  visible: boolean;
  current: string;
  starred: string[];
  recent: string[];
  onClose: () => void;
  onPick: (id: string) => void;
}) {
  const size = useScreenSize();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [text, setText] = useState('');
  useCoverFrame(visible);

  const ordered = useMemo(() => {
    const first = [current, ...starred, ...recent].map((id) => exerciseById(id)).filter((e): e is Exercise => Boolean(e));
    const seen = new Set<string>();
    const list: Exercise[] = [];
    for (const exercise of [...first, ...exercisesIn(muscleGroups)]) {
      if (seen.has(exercise.id)) continue;
      seen.add(exercise.id);
      list.push(exercise);
    }
    return list;
  }, [current, starred, recent]);

  const query = text.trim().toLowerCase();
  const shown = query ? ordered.filter((exercise) => exercise.name.toLowerCase().includes(query)) : ordered;

  const close = () => {
    setText('');
    onClose();
  };
  const pick = (id: string) => {
    setText('');
    onPick(id);
  };

  const phone = size === 'phone';
  useRestoreFocus(visible);
  return (
    <Modal visible={visible} transparent animationType={phone ? 'slide' : 'fade'} onRequestClose={close}>
      <View style={[styles.area, !phone && styles.areaWide]}>
        <View
          testID="exercise-picker"
          role="dialog"
          aria-modal
          aria-label="Pick an exercise"
          style={[styles.sheet, phone ? { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom } : [styles.sheetWide, { height: Math.min(720, Math.round(height * 0.85)) }]]}>
          <View style={styles.header}>
            <Text accessibilityRole="header" style={[type.title, styles.title]}>
              Pick an exercise
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close the exercise picker"
              testID="picker-close"
              onPress={close}
              style={({ pressed }) => [styles.close, pressed && shared.pressed]}>
              <Icon name="close" />
            </Pressable>
          </View>
          <View style={styles.field}>
            <Icon name="search" size={20} color={colors.textMuted} />
            <TextInput
              testID="picker-search"
              accessibilityLabel="Search exercises"
              placeholder="Search exercises"
              placeholderTextColor={colors.textMuted}
              value={text}
              onChangeText={setText}
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.input}
            />
          </View>
          {shown.length === 0 ? (
            <Text accessibilityLiveRegion="polite" style={styles.none} testID="picker-none">
              No exercises match “{text.trim()}”.
            </Text>
          ) : (
            <FlatList
              testID="picker-list"
              data={shown}
              keyExtractor={(exercise) => exercise.id}
              initialNumToRender={20}
              windowSize={7}
              keyboardShouldPersistTaps="handled"
              style={styles.list}
              renderItem={({ item }) => {
                const on = item.id === current;
                return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${item.name}${on ? ', selected now' : ''}`}
                    accessibilityState={{ selected: on }}
                    testID={`picker-row-${item.id}`}
                    onPress={() => pick(item.id)}
                    style={({ pressed }) => [styles.row, on && styles.rowOn, pressed && shared.pressed]}>
                    <View style={styles.rowText}>
                      <Text numberOfLines={2} style={type.bodyBold}>
                        {item.name}
                      </Text>
                      <Text numberOfLines={1} style={type.small}>
                        {item.group}
                        {starred.includes(item.id) ? ' · starred' : ''}
                      </Text>
                    </View>
                    {on ? <Text style={styles.tick}>✓</Text> : null}
                  </Pressable>
                );
              }}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  area: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.background },
  areaWide: { backgroundColor: colors.scrim, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  sheet: { flex: 1, width: '100%', gap: spacing.md, paddingHorizontal: spacing.lg, backgroundColor: colors.background },
  // flex 0 would make the height count for nothing on the web (flex-basis wins over height).
  sheetWide: {
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: 'auto',
    maxWidth: 560,
    paddingVertical: spacing.lg,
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
  field: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
  },
  input: { flex: 1, minWidth: 0, height: 50, color: colors.text, fontFamily: fonts.body, fontSize: 16 },
  none: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.textMuted, padding: spacing.md },
  list: { flex: 1 },
  row: {
    minHeight: touchTarget + 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  rowOn: { backgroundColor: colors.accentSoft },
  rowText: { flex: 1, minWidth: 0 },
  tick: { fontFamily: fonts.bodyBold, fontSize: 18, color: colors.accent },
});
