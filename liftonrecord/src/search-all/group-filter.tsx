/**
 * The Muscle groups drop-down on Search all exercises (GYM-70) and Pick exercises (GYM-347): a button that opens a
 * list of checkboxes.
 * All muscle groups first, then today's groups (tagged Picked for today), then the others.
 */

import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing, textSize, touchTarget, type } from '@/constants/theme';
import { allCategories, muscleGroups } from '@/home/groups';

/** On the web a checkbox ticks with Space; react-native-web presses on Enter already. */
function spaceTicks(toggle: () => void) {
  if (Platform.OS !== 'web') return {};
  return {
    onKeyDown: (event: { key: string; preventDefault: () => void }) => {
      if (event.key === ' ') {
        event.preventDefault();
        toggle();
      }
    },
  };
}

function Check({ label, checked, onToggle, testID, tag }: { label: string; checked: boolean; onToggle: () => void; testID: string; tag?: string }) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={tag ? `${label}, ${tag}` : label}
      accessibilityState={{ checked }}
      aria-checked={checked}
      testID={testID}
      onPress={onToggle}
      {...(spaceTicks(onToggle) as object)}
      style={({ pressed }) => [styles.check, pressed && styles.pressed]}>
      <View style={[styles.box, checked && styles.boxOn]}>{checked ? <Text style={styles.tick}>✓</Text> : null}</View>
      <Text numberOfLines={1} style={styles.checkText}>
        {label}
      </Text>
      {tag ? (
        <View style={styles.tag}>
          <Text numberOfLines={1} style={styles.tagText}>
            {tag}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

/** What the drop-down button says: the checked groups, All muscle groups, or No muscle group checked. */
export function groupsText(checked: readonly string[], groups: readonly string[] = allCategories): string {
  if (checked.length === 0) return 'No muscle group checked';
  if (groups.every((group) => checked.includes(group))) return 'All muscle groups';
  return groups.filter((group) => checked.includes(group)).join(', ');
}

export function GroupFilter({
  checked,
  today,
  onChange,
  groups = allCategories,
  testID = 'sa-group',
  inRow = false,
  noneIsAll = false,
}: {
  checked: string[];
  today: string[];
  onChange: (next: string[]) => void;
  /** The muscle groups to list. */
  groups?: readonly string[];
  testID?: string;
  /** Beside another filter: shares the line while closed and takes the whole line while open, so the names fit. */
  inRow?: boolean;
  /** Nothing checked lists every muscle group (GYM-372): All muscle groups shows as checked, and ticking it unchecks the rest. */
  noneIsAll?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const none = noneIsAll && checked.length === 0;
  const all = none || groups.every((group) => checked.includes(group));
  const ordered = [...groups.filter((group) => today.includes(group)), ...groups.filter((group) => !today.includes(group))];
  const text = none ? 'All muscle groups' : groupsText(checked, groups);
  const toggle = (group: string) => {
    if (!checked.includes(group)) return onChange([...checked, group]);
    const left = checked.filter((item) => item !== group);
    // Everything but Chest: the extra categories go too, or its push-ups would stay listed under Calisthenics (GYM-418).
    const isMuscle = (item: string) => (muscleGroups as readonly string[]).includes(item);
    onChange(all && isMuscle(group) ? left.filter(isMuscle) : left);
  };
  return (
    <View style={[styles.wrap, inRow && styles.inRow, inRow && open && styles.inRowOpen]}>
      <Text style={inRow ? type.fieldLabel : type.label}>Muscle groups</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Muscle groups: ${text}`}
        accessibilityState={{ expanded: open }}
        aria-expanded={open}
        testID={`${testID}s`}
        onPress={() => setOpen(!open)}
        style={({ pressed }) => [styles.button, open && styles.buttonOpen, pressed && styles.pressed]}>
        <Text numberOfLines={2} style={styles.value} testID={`${testID}s-text`}>
          {text}
        </Text>
        <Text style={styles.caret}>{open ? '▲' : '▼'}</Text>
      </Pressable>
      {open ? (
        <View style={styles.panel} testID={`${testID}s-options`}>
          <Check label="All muscle groups" checked={all} testID={`${testID}-all`} onToggle={() => onChange(all || noneIsAll ? [] : [...groups])} />
          {ordered.map((group) => (
            <Check
              key={group}
              label={group}
              checked={checked.includes(group)}
              tag={today.includes(group) ? 'Picked for today' : undefined}
              testID={`${testID}-${group}`}
              onToggle={() => toggle(group)}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 4 },
  inRow: { flex: 1, minWidth: 140 },
  inRowOpen: { flexBasis: '100%' },
  button: {
    minHeight: touchTarget + 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  buttonOpen: { borderColor: colors.accent },
  value: { flex: 1, fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.text },
  caret: { fontSize: textSize.label, color: colors.textMuted },
  panel: { borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surfaceRaised, paddingVertical: spacing.xs },
  check: { minHeight: touchTarget, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.md },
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
  tick: { color: colors.onAccent, fontSize: 16, lineHeight: 18, fontFamily: fonts.bodyBold },
  checkText: { flexShrink: 1, fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.text },
  tag: { flexShrink: 1, paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.sm, backgroundColor: colors.accentSoft },
  tagText: { fontFamily: fonts.bodySemiBold, fontSize: 12, color: '#FFA35C' },
  pressed: { opacity: 0.7 },
});
