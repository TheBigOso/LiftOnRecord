import { usePathname } from 'expo-router';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Icon } from '@/components/icon';
import { colors, layout, radius, spacing, textSize, touchTarget, type } from '@/constants/theme';
import { useSaved } from '@/pick/saved/saved-store';
import { everythingFreeLine, paidPlanScreensGoHome } from '@/plan/hidden-plan-screens';
import { usePlanState } from '@/plan/plan-store';
import { useSession } from '@/state/session';

import { useGoTo, useOpenMenuLine } from './navigate';
import {
  mainButtons,
  menuLines,
  pathForMainButton,
  planLineLabel,
  type MainButton,
  type MainPlace,
  type MenuLine,
} from './routes';

/** One of the five main buttons, drawn stacked (bar, rail) or in a row (side menu). */
export function MainNavButton({
  button,
  active,
  direction,
}: {
  button: MainButton;
  active: boolean;
  direction: 'stacked' | 'row';
}) {
  const { workoutInProgress } = useSession();
  const goTo = useGoTo();
  const tint = active ? colors.accent : direction === 'row' ? colors.text : colors.textMuted;
  // Under 360 px wide the five equal slots are too narrow for "Leaderboard" at the 12 px label floor, so each
  // button starts at its own label's width and they share what is left (GYM-255).
  const { width } = useWindowDimensions();
  const tight = direction === 'stacked' && width < 360;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={button.label}
      aria-current={active ? 'page' : undefined}
      testID={`main-${button.place}`}
      onPress={() => goTo(pathForMainButton(button, workoutInProgress))}
      style={({ pressed }) => [
        direction === 'stacked' ? [styles.stacked, tight && styles.stackedTight] : [styles.row, styles.rowCompact],
        active && direction === 'row' && styles.rowActive,
        pressed && styles.pressed,
      ]}>
      <Icon name={button.icon} size={direction === 'stacked' ? 24 : 22} color={tint} />
      <Text
        numberOfLines={1}
        style={[direction === 'stacked' ? styles.stackedLabel : styles.rowLabel, { color: tint }]}>
        {button.label}
      </Text>
    </Pressable>
  );
}

export function MainNavButtons({
  active,
  direction,
}: {
  active?: MainPlace;
  direction: 'stacked' | 'row';
}) {
  return (
    <>
      {mainButtons.map((button) => (
        <MainNavButton
          key={button.place}
          button={button}
          active={button.place === active}
          direction={direction}
        />
      ))}
    </>
  );
}

/** The Menu lines, shared by the slide-in Menu and the computer side menu. */
export function MenuLines({
  where,
  only,
  activePath,
}: {
  where: 'menu' | 'sideMenu';
  /** The side menu draws the plan line first, above the main buttons, and the rest below them. */
  only?: 'plan' | 'rest';
  activePath?: string;
}) {
  const session = useSession();
  const { plan, isDeveloper, coachOpened } = session;
  // Which Pro plan comes from Go Pro's store (GYM-75): "Pro, monthly" or "Pro, yearly".
  const { proKind } = usePlanState();
  // How many workouts are saved, the coach row included; no number when none (GYM-189).
  const saved = useSaved();
  const savedCount = saved.saved.length + (saved.coachWorkout ? 1 : 0);
  const openLine = useOpenMenuLine();
  const pathname = usePathname();
  // Workout settings goes back where it was opened from on Save (GYM-182): the Menu, or the screen beside the side menu.
  const withFrom = (line: MenuLine): MenuLine =>
    line.key === 'workout-settings' ? { ...line, path: `${line.path}?from=${where === 'menu' ? '/menu' : pathname}` } : line;
  const lines = menuLines.filter(
    (line) =>
      (!line.developerOnly || isDeveloper) &&
      !(where === 'sideMenu' && line.hideInSideMenu) &&
      (only === undefined || (only === 'plan') === Boolean(line.planLine))
  );
  return (
    <>
      {lines.map((line) => (
        <MenuLineButton
          key={line.key}
          line={line}
          label={line.planLine ? (paidPlanScreensGoHome(session) ? everythingFreeLine : planLineLabel(plan, proKind)) : line.label}
          count={line.key === 'saved-workouts' && savedCount > 0 ? savedCount : undefined}
          badge={line.key === 'coach' && !coachOpened ? 'New' : undefined}
          active={where === 'sideMenu' && !line.planLine && isLineActive(line, activePath)}
          compact={where === 'sideMenu'}
          onPress={() => openLine(withFrom(line))}
        />
      ))}
    </>
  );
}

/** Only lines with a place of their own are highlighted, so two lines never light up together. */
const highlightable = new Set(['profile', 'workout-settings', 'stats', 'developer']);

function isLineActive(line: MenuLine, activePath?: string) {
  return highlightable.has(line.key) && line.path === activePath;
}

function MenuLineButton({
  line,
  label,
  active,
  compact,
  onPress,
  count,
  badge,
}: {
  line: MenuLine;
  label: string;
  /** A number shown at the end of the line, like how many workouts are saved. */
  count?: number;
  /** A short pill tag shown at the end of the line, like "New" on AI coach (GYM-186). */
  badge?: string;
  active: boolean;
  /** Tighter rows for the computer side menu, where a mouse is used. */
  compact: boolean;
  onPress: () => void;
}) {
  const accessible = [label, badge, count !== undefined ? String(count) : undefined].filter(Boolean).join(', ');
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessible}
      aria-current={active ? 'page' : undefined}
      testID={`line-${line.key}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        compact && styles.rowCompact,
        line.planLine && styles.planLine,
        active && styles.rowActive,
        pressed && styles.pressed,
      ]}>
      <Icon
        name={line.icon}
        size={20}
        color={line.planLine || active ? colors.accent : colors.textMuted}
      />
      {/* The plan line may wrap to two lines so Ryan's words are never cut off in the narrow desktop side menu (GYM-289.1). */}
      <Text numberOfLines={line.planLine ? 2 : 1} style={[styles.rowLabel, active && { color: colors.accent }]}>
        {label}
      </Text>
      {badge ? (
        <View style={styles.badge} testID={`badge-${line.key}`}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      ) : null}
      {count !== undefined ? (
        <Text style={styles.count} testID={`count-${line.key}`}>
          {count}
        </Text>
      ) : null}
    </Pressable>
  );
}

export function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  stacked: {
    flex: 1,
    minHeight: layout.bottomBarHeight,
    minWidth: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  stackedTight: { flexBasis: 'auto' },
  stackedLabel: { ...type.label, fontSize: textSize.label },
  row: {
    minHeight: touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderCurve: 'continuous',
  },
  // Tighter padding for a mouse, but still 44 px tall (touch screens on computers).
  rowCompact: { minHeight: touchTarget },
  rowActive: { backgroundColor: colors.accentSoft },
  count: { ...type.bodyBold, color: colors.textMuted },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
  },
  badgeText: type.tag,
  rowLabel: { ...type.bodyBold, flex: 1 },
  planLine: {
    borderWidth: 1.5,
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
    marginBottom: spacing.sm,
  },
  pressed: { opacity: 0.7 },
  divider: { height: 1, backgroundColor: colors.line, marginVertical: spacing.md },
});
