/**
 * Screen 10, AI coach (GYM-19, GYM-78, GYM-79, GYM-94, GYM-133, GYM-177, GYM-178, GYM-179, GYM-196).
 * Free: only the locked card with Go Pro. Pro: the critique (when opened with Ask AI for a critique), Your next
 * workout, the conversation, quick questions and the message box; on tablet and computer the What the coach
 * can see panel sits beside it. Replies come from the stand-in in ./stand-in.ts: there is no AI service yet.
 */

import { useEffect, useRef, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, spacing, type } from '@/constants/theme';
import { useScreenSize } from '@/hooks/use-screen-size';
import { screens } from '@/shell/routes';
import { setSession, useSession } from '@/state/session';

import { loadLiveCoach } from './actions';
import { CritiqueCard, LockedCard, NextWorkoutCard } from './cards';
import { Chat } from './chat';
import { Composer, QuickQuestions } from './composer';
import { SidePanel } from './side-panel';
import { useCoach } from './store';
import { VideoSheet } from './video-sheet';

/** `inSheet`: shown in the sheet over a workout (GYM-251). The sheet is narrow, so it always uses the phone layout. */
export function CoachScreen({ inSheet = false }: { inSheet?: boolean } = {}) {
  const session = useSession();
  const screenSize = useScreenSize();
  const size = inSheet ? 'phone' : screenSize;
  const wide = size !== 'phone';
  const coach = useCoach();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const count = useRef(coach.messages.length);
  const pro = session.plan === 'pro';

  // Opening the AI coach clears the Menu's "New" tag (GYM-186).
  useEffect(() => {
    if (!session.coachOpened) setSession({ coachOpened: true });
  }, [session.coachOpened]);

  // Server builds: the saved conversation and the messages left today (does nothing with the switch off).
  useEffect(() => {
    if (pro) void loadLiveCoach();
  }, [pro]);

  if (!pro) {
    return (
      <ScrollView
        style={styles.root}
        contentContainerStyle={[styles.lockedBody, wide && styles.bodyWide]}
        testID={`screen-${screens.coach.number}`}>
        <LockedCard />
      </ScrollView>
    );
  }

  // A new message scrolls the conversation to the end so the answer is in view.
  const onContentSize = () => {
    if (coach.messages.length !== count.current) {
      count.current = coach.messages.length;
      scroll.current?.scrollToEnd({ animated: true });
    }
  };

  return (
    <View style={[styles.root, wide && styles.rootWide]} testID={`screen-${screens.coach.number}`}>
      <View style={styles.main}>
        <ScrollView ref={scroll} onContentSizeChange={onContentSize} contentContainerStyle={[styles.body, wide && styles.bodyWide]}>
          <View style={styles.stack}>
            {size === 'phone' ? (
              <Text style={type.small} testID="coach-subtitle">
                Uses your logs, routine and favorites.
              </Text>
            ) : null}
            {coach.critique ? <CritiqueCard /> : null}
            <NextWorkoutCard />
            <Text accessibilityRole="header" style={type.heading}>
              Keep talking
            </Text>
            <Chat />
            <QuickQuestions />
          </View>
        </ScrollView>
        <View style={styles.composerWrap}>
          <Composer />
        </View>
      </View>
      {wide ? (
        <ScrollView style={[styles.side, size === 'desktop' && styles.sideDesktop]} contentContainerStyle={styles.sideBody}>
          <SidePanel />
        </ScrollView>
      ) : null}
      <VideoSheet />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  rootWide: { flexDirection: 'row' },
  main: { flex: 1, minWidth: 0 },
  lockedBody: { padding: spacing.lg, flexGrow: 1, justifyContent: 'center' },
  body: { padding: spacing.lg, paddingBottom: spacing.xl },
  bodyWide: { padding: spacing.xl },
  stack: { gap: spacing.lg, maxWidth: 760, width: '100%', alignSelf: 'center' },
  composerWrap: { width: '100%', maxWidth: 808, alignSelf: 'center' },
  side: { width: 280, flexGrow: 0, flexShrink: 0, borderLeftWidth: 1, borderLeftColor: colors.line },
  sideDesktop: { width: 320 },
  sideBody: { padding: spacing.lg },
});
