/**
 * The app frame (GYM-02): the bottom bar on a phone, the rail on a tablet and
 * the side menu on a computer, with the top bar. Screens are drawn inside it.
 */

import { Redirect, useGlobalSearchParams, usePathname } from 'expo-router';
import { useState, type ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/avatar';
import { Icon } from '@/components/icon';
import { SearchBox } from '@/home/search-box';
import { colors, fonts, layout, radius, spacing, touchTarget, type } from '@/constants/theme';
import { useHydrated } from '@/hooks/use-hydrated';
import { useInert } from '@/hooks/use-inert';
import { useKeyboardOpen } from '@/hooks/use-keyboard-open';
import { useScreenSize, type ScreenSize } from '@/hooks/use-screen-size';
import { keyboardAway } from '@/pick/keyboard-away';
import { SaveWarning } from '@/save/save-warning';
import { areaHidden, hiddenAreaForPath } from '@/slim/slim-loop';
import { stepShown } from '@/pick/step-shown';
import { useSession } from '@/state/session';
import { ResumeBar } from '@/workout/resume-bar';
import { useWorkoutStart, WorkoutTimer } from '@/workout/workout-timer';

import { ChangeMuscles } from './change-muscles';
import { useFrameCovered } from './frame-cover';
import { KeyboardRoom } from './keyboard-room';
import { MenuOverlay } from './menu-overlay';
import { Divider, MainNavButtons, MenuLines } from './nav-buttons';
import { backToExerciseList, open, useGoBack, useGoTo } from './navigate';
import { usePhoneBack } from './phone-back';
import { href, screenForPath, screens, type ScreenInfo } from './routes';
import { useBackTarget, useTrailKeeper } from './trail';

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const size = useScreenSize();
  const session = useSession();
  const coveredByScreen = useFrameCovered();
  const screen = screenForPath(pathname);
  const hydrated = useHydrated();
  const keyboardOpen = useKeyboardOpen();
  const [underMenu, setUnderMenu] = useState<ScreenInfo | undefined>(undefined);
  // The part a screen is open at (Profile's settings or privacy part), so the right menu line is lit (GYM-252).
  const { part: partParam } = useGlobalSearchParams<{ part?: string }>();
  const part = typeof partParam === 'string' ? partParam : undefined;
  const [underMenuPart, setUnderMenuPart] = useState<string | undefined>(undefined);
  useTrailKeeper();
  usePhoneBack();

  // On the web the server does not know the window width or who is signed in,
  // so the frame is drawn only once the page is running in the browser.
  if (!hydrated) {
    return <View style={styles.root} />;
  }

  // The terms and the privacy policy can be read signed out, with no frame around them (GYM-466).
  if (!session.signedIn && (screen?.path === screens.terms.path || screen?.path === screens.privacy.path)) {
    return <KeyboardRoom style={styles.root}>{children}</KeyboardRoom>;
  }

  if (!session.signedIn && screen?.path !== screens.signIn.path) {
    return <Redirect href={href(screens.signIn.path)} />;
  }

  // While the Menu is open, the frame still shows the screen underneath it.
  const isMenu = screen?.path === screens.menu.path;
  if (screen && !isMenu && screen !== underMenu) setUnderMenu(screen);
  if (screen && !isMenu && part !== underMenuPart) setUnderMenuPart(part);
  const shown = isMenu ? (underMenu ?? screens.home) : screen;
  const shownPart = isMenu ? underMenuPart : part;

  // The Developer panel is for developer accounts only, also by address (GYM-43, GYM-77).
  if (screen?.path === screens.developer.path && !session.isDeveloper) {
    return <Redirect href={href(screens.home.path)} />;
  }

  // The slim app (GYM-314): a hidden area's screen opens Home, however the person got to the address. This is the
  // one address guard for all of them, the way GYM-289 sends /go-pro and /ad Home. Nothing is deleted: one line
  // in src/slim/slim-loop.ts brings an area back and its screen opens again.
  if (screen && hiddenAreaForPath(screen.path)) {
    return <Redirect href={href(screens.home.path)} />;
  }

  const mode = shown?.frame ?? 'full';
  // On a phone a sheet fills the screen, so the frame is not drawn at all (GYM-130, GYM-163).
  const showFrame = mode === 'full' || (mode === 'sheet' && size !== 'phone');
  // On tablet and computer the frame stays in view behind a sheet but cannot be used.
  const covered = showFrame && (mode === 'sheet' || coveredByScreen);

  if (!showFrame) {
    return <KeyboardRoom style={styles.root}>{children}</KeyboardRoom>;
  }

  const frameProps = { screen: shown, part: shownPart, size, covered: covered || isMenu };

  return (
    <KeyboardRoom style={[styles.root, size !== 'phone' && styles.rootWide]}>
      {size === 'desktop' && <SideMenu {...frameProps} />}
      {size === 'tablet' && <Rail {...frameProps} />}
      <View style={styles.main}>
        <TopBar {...frameProps} />
        <SaveWarning />
        <Coverable covered={isMenu} dim={false} style={styles.content}>
          {children}
        </Coverable>
        {/* Between the page and the bottom bar, so it never lies over a page's own bottom bar (GYM-92). */}
        {/* Both step aside for the keyboard, which leaves little enough room for the page (GYM-360). */}
        {keyboardOpen ? null : (
          <Coverable covered={covered || isMenu}>
            <ResumeBar />
          </Coverable>
        )}
        {size === 'phone' && !keyboardOpen && <BottomBar {...frameProps} />}
      </View>
      {isMenu && <MenuOverlay screen={shown} part={shownPart} />}
    </KeyboardRoom>
  );
}

/** Screens with the search box in the tablet and computer top bar: Home (hidden for now, GYM-346), Pick exercises, Go Pro, Leaderboard, Social, AI coach, Workout settings. */
const searchInTopBar = new Set<string>([
  ...(areaHidden('homeSearch') ? [] : [screens.home.number]),
  screens.pickExercises.number,
  screens.goPro.number,
  screens.leaderboard.number,
  screens.social.number,
  screens.coach.number,
  screens.workoutSettings.number,
]);

type FrameProps = { screen?: ScreenInfo; part?: string; size: ScreenSize; covered: boolean };

/** Dims a part of the frame and stops it from being used while a sheet is open. */
function Coverable({
  covered,
  dim = true,
  style,
  children,
}: {
  covered: boolean;
  /** The frame is dimmed when covered. The page under the Menu is not: the Menu has its own shade. */
  dim?: boolean;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const ref = useInert(covered);
  return (
    <View
      ref={ref}
      style={[style, covered && dim && styles.covered]}
      pointerEvents={covered ? 'none' : 'auto'}
      accessibilityElementsHidden={covered}
      importantForAccessibility={covered ? 'no-hide-descendants' : 'auto'}
      aria-hidden={covered}
      testID={covered ? 'frame-covered' : undefined}>
      {children}
    </View>
  );
}

function BottomBar({ screen, covered }: FrameProps) {
  const insets = useSafeAreaInsets();
  return (
    <Coverable covered={covered}>
      <View
        role="navigation"
        aria-label="Main"
        testID="bottom-bar"
        style={[styles.bottomBar, { paddingBottom: insets.bottom }]}>
        <MainNavButtons active={screen?.place} direction="stacked" />
      </View>
    </Coverable>
  );
}

function Rail({ screen, covered }: FrameProps) {
  const insets = useSafeAreaInsets();
  return (
    <Coverable covered={covered}>
      <View
        testID="rail"
        style={[styles.rail, { paddingTop: insets.top + spacing.md, paddingLeft: insets.left }]}>
        <MenuButton />
        <View style={styles.railButtons}>
          <MainNavButtons active={screen?.place} direction="stacked" />
        </View>
        <View style={styles.grow} />
        <ProfileButton />
      </View>
    </Coverable>
  );
}

function SideMenu({ screen, part, covered }: FrameProps) {
  const insets = useSafeAreaInsets();
  const { profileName, goal } = useSession();
  const goTo = useGoTo();
  return (
    <Coverable covered={covered}>
      <View testID="side-menu" style={[styles.sideMenu, { paddingTop: insets.top + spacing.lg }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Lift On Record, go to Home"
          testID="wordmark"
          onPress={() => goTo(screens.home.path)}
          style={styles.wordmark}>
          <Text style={styles.wordmarkText}>Lift On Record</Text>
        </Pressable>
        <ScrollView contentContainerStyle={styles.sideMenuLines}>
          <MenuLines where="sideMenu" only="plan" screen={screen} part={part} />
          <MainNavButtons active={screen?.place} direction="row" />
          <Divider />
          <MenuLines where="sideMenu" only="rest" screen={screen} part={part} />
        </ScrollView>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Your account, open the menu"
          testID="account-chip"
          onPress={() => open(screens.menu.path)}
          style={styles.accountChip}>
          <Avatar name={profileName} />
          <View style={styles.accountText}>
            <Text numberOfLines={1} style={type.bodyBold}>
              {profileName}
            </Text>
            <Text numberOfLines={1} style={type.small}>
              Focus: {goal}
            </Text>
          </View>
        </Pressable>
      </View>
    </Coverable>
  );
}

function TopBar({ screen, size, covered }: FrameProps) {
  const { pickStep } = useSession();
  const insets = useSafeAreaInsets();
  // The screen the person came from, or the fixed back place on a fresh load.
  const back = useBackTarget(screen);
  const goBack = useGoBack();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  // The timer and Add more exercises only just miss each other on a narrow phone, so both are a little smaller (GYM-473).
  const tight = useWorkoutStart() > 0 && width < 380;
  // On a phone the Workout page's name sits under the row: beside the back button it looked like a button (GYM-350).
  const titleBelow = size === 'phone' && back !== undefined && screen?.path === screens.workout.path;
  // Pick exercises has its search box on the page, so this bar is outside it; on a wide first step the box is in here (GYM-433).
  const closesKeyboard = screen?.path === screens.pickExercises.path && (size === 'phone' || pickStep !== 'groups');
  // The exercise list of Pick exercises has Change right after its title (GYM-424).
  const changeBeside = screen?.path === screens.pickExercises.path && stepShown(pickStep) === 'exercises';
  return (
    <Coverable covered={covered} style={styles.topBarLayer}>
      <View
        testID="top-bar"
        {...(closesKeyboard ? keyboardAway : {})}
        style={[styles.topBar, { paddingTop: size === 'phone' ? insets.top : spacing.sm }]}>
        {size === 'phone' && <MenuButton />}
        {back && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={back.action ? back.label : `Back to ${back.label}`}
            testID="back-button"
            onPress={() => (back.action ? backToExerciseList(pathname) : goBack(back.path))}
            style={({ pressed }) => [styles.backChip, back.action && styles.backChipAction, pressed && styles.pressed]}>
            <Icon name="back" size={20} color={back.action ? colors.onAccent : colors.text} />
            <Text numberOfLines={1} style={[type.bodyBold, back.action && styles.backActionText, back.action && tight && styles.backActionTight]}>
              {back.label}
            </Text>
          </Pressable>
        )}
        {titleBelow ? <View style={styles.titleGap} /> : (
          <Text
            accessibilityRole="header"
            numberOfLines={2}
            style={[styles.title, size === 'phone' && (back || changeBeside) && styles.titleBesideBack, changeBeside && styles.titleBesideChange]}>
            {screen?.name ?? 'Lift On Record'}
          </Text>
        )}
        {changeBeside ? (
          <>
            <ChangeMuscles />
            <View style={styles.titleGap} />
          </>
        ) : null}
        {/* On tablet and computer the search box sits in the top bar on these screens (GYM-96, GYM-122, wire diagram). */}
        {/* The exercise step of Pick exercises has its own search box above Search all exercises (GYM-329), so one is enough. */}
        {size !== 'phone' && screen && searchInTopBar.has(screen.number) && !(screen.number === screens.pickExercises.number && pickStep !== 'groups') && <SearchBox floating />}
        <WorkoutTimer tight={tight} />
        {size === 'phone' && <ProfileButton />}
      </View>
      {titleBelow ? (
        <Text accessibilityRole="header" style={styles.titleBelow} testID="title-below">
          {screen?.name}
        </Text>
      ) : null}
    </Coverable>
  );
}

function MenuButton() {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Open menu"
      testID="menu-button"
      onPress={() => open(screens.menu.path)}
      style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
      <Icon name="menu" />
    </Pressable>
  );
}

function ProfileButton() {
  const { profileName } = useSession();
  const goTo = useGoTo();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Your profile"
      testID="profile-button"
      onPress={() => goTo(screens.profile.path)}
      style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
      <Avatar name={profileName} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  rootWide: { flexDirection: 'row' },
  main: { flex: 1, minWidth: 0 },
  content: { flex: 1 },
  grow: { flex: 1 },
  covered: { opacity: 0.35 },
  pressed: { opacity: 0.7 },
  bottomBar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  rail: {
    flex: 1,
    width: layout.railWidth,
    alignItems: 'center',
    paddingBottom: spacing.lg,
    backgroundColor: colors.surface,
    borderRightWidth: 1,
    borderRightColor: colors.line,
  },
  railButtons: { alignSelf: 'stretch', marginTop: spacing.md, height: layout.bottomBarHeight * 5 },
  sideMenu: {
    flex: 1,
    width: layout.sideMenuWidth,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRightWidth: 1,
    borderRightColor: colors.line,
    gap: spacing.md,
  },
  sideMenuLines: { gap: 2 },
  wordmark: { minHeight: touchTarget, justifyContent: 'center', paddingHorizontal: spacing.md },
  wordmarkText: { fontSize: 30, fontFamily: fonts.displayBold, color: colors.text },
  accountChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    minHeight: touchTarget,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.background,
  },
  accountText: { flex: 1, minWidth: 0 },
  /** Lifts the top bar over the page so the search results can lie on top of it. */
  topBarLayer: { zIndex: 20 },
  topBar: {
    minHeight: layout.topBarHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  // Takes its own text width first, so the search box (which gives way) shrinks before the title wraps.
  title: { ...type.title, flexGrow: 1, flexShrink: 1, flexBasis: 'auto', minWidth: 0 },
  // On a phone the title shares the bar with the back button, so it is smaller and may wrap.
  titleBesideBack: { fontSize: 18, lineHeight: 21 },
  titleBesideChange: { flexGrow: 0 },
  titleGap: { flex: 1 },
  titleBelow: { ...type.title, fontSize: 18, lineHeight: 21, paddingHorizontal: spacing.lg },
  backChipAction: { maxWidth: 220, flexShrink: 1, backgroundColor: colors.accent },
  backActionText: { flexShrink: 1, fontSize: 15, color: colors.onAccent },
  backActionTight: { fontSize: 14 },
  backChip: {
    minHeight: touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingLeft: spacing.sm,
    paddingRight: spacing.md,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceRaised,
    maxWidth: 180,
  },
  iconButton: {
    width: touchTarget,
    height: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
