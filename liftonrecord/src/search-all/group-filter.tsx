/**
 * The Muscle groups drop-down on Search all exercises (GYM-70): a button that opens a list of checkboxes.
 * All muscle groups first, then today's groups (tagged Picked for today), then the others.
 */

import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing, textSize, touchTarget, type } from '@/constants/theme';
import { muscleGroups } from '@/home/groups';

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
export function groupsText(checked: readonly string[]): string {
  if (checked.length === 0) return 'No muscle group checked';
  if (checked.length === muscleGroups.length) return 'All muscle groups';
  return muscleGroups.filter((group) => checked.includes(group)).join(', ');
}

export function GroupFilter({ checked, today, onChange }: { checked: string[]; today: string[]; onChange: (next: string[]) => void }) {
  const [open, setOpen] = useState(false);
  const all = checked.length === muscleGroups.length;
  const ordered = [...muscleGroups.filter((group) => today.includes(group)), ...muscleGroups.filter((group) => !today.includes(group))];
  const text = groupsText(checked);
  const toggle = (group: string) => onChange(checked.includes(group) ? checked.filter((item) => item !== group) : [...checked, group]);
  return (
    <View style={styles.wrap}>
      <Text style={type.label}>Muscle groups</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Muscle groups: ${text}`}
        accessibilityState={{ expanded: open }}
        aria-expanded={open}
        testID="sa-groups"
        onPress={() => setOpen(!open)}
        style={({ pressed }) => [styles.button, open && styles.buttonOpen, pressed && styles.pressed]}>
        <Text numberOfLines={2} style={styles.value} testID="sa-groups-text">
          {text}
        </Text>
        <Text style={styles.caret}>{open ? '▲' : '▼'}</Text>
      </Pressable>
      {open ? (
        <View style={styles.panel} testID="sa-groups-options">
          <Check label="All muscle groups" checked={all} testID="sa-group-all" onToggle={() => onChange(all ? [] : [...muscleGroups])} />
          {ordered.map((group) => (
            <Check
              key={group}
              label={group}
              checked={checked.includes(group)}
              tag={today.includes(group) ? 'Picked for today' : undefined}
              testID={`sa-group-${group}`}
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
