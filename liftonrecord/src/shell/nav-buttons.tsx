import { usePathname } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { colors, layout, radius, spacing, textSize, touchTarget, type } from '@/constants/theme';
import { useSaved } from '@/pick/saved/saved-store';
import { everythingFreeLine, paidPlanScreensGoHome } from '@/plan/hidden-plan-screens';
import { usePlanState } from '@/plan/plan-store';
import { getSession, setSession, useSession } from '@/state/session';

import { useGoTo, useOpenMenuLine } from './navigate';
import {
  activeNavKey,
  mainButtons,
  menuLines,
  pathForMainButton,
  planLineLabel,
  type MainButton,
  type MainPlace,
  type MenuLine,
  type ScreenInfo,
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
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={button.label}
      aria-current={active ? 'page' : undefined}
      testID={`main-${button.place}`}
      onPress={() => {
        // The Muscle group button opens the page on its own, so the Start workout flow's back button goes (GYM-309).
        if (button.place === 'muscle' && getSession().startWorkoutFlow) setSession({ startWorkoutFlow: false });
        goTo(pathForMainButton(button, workoutInProgress));
      }}
      style={({ pressed }) => [
        direction === 'stacked' ? styles.stacked : [styles.row, styles.rowCompact],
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

/** The Menu lines, shared by the slide-in Menu (phone, tablet) and the computer side menu: one list, one order. */
export function MenuLines({
  where,
  only,
  screen,
  part,
}: {
  where: 'menu' | 'sideMenu';
  /** The side menu draws the plan line first, above the main buttons, and the rest below them. */
  only?: 'plan' | 'rest';
  /** The screen showing (under the Menu when it is open) and the part it is open at, for the one lit line. */
  screen?: ScreenInfo;
  part?: string;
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
  const visible = menuLines.filter((line) => !line.developerOnly || isDeveloper);
  // One lit control for the screen showing (GYM-252). The side menu also shows the main buttons, which win.
  const lit = activeNavKey(screen, part, visible, where === 'sideMenu').line;
  const lines = visible.filter(
    (line) => only === undefined || (only === 'plan') === Boolean(line.planLine)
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
          active={line.key === lit}
          compact={where === 'sideMenu'}
          onPress={() => openLine(withFrom(line))}
        />
      ))}
    </>
  );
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
  badgeText: { ...type.label, color: colors.onAccent },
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
