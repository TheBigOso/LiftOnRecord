/**
 * Screen 12, Developer panel (GYM-43, GYM-77, GYM-184, GYM-185). Hidden: the frame sends anyone
 * without developer status back to Home, also by address (src/shell/shell.tsx), and this screen
 * checks again before drawing anything. The back button is the frame's own (Back to Home).
 * Phone: one column. Tablet and computer: two columns.
 */

import { useEffect, useRef, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { spacing, type } from '@/constants/theme';
import { useScreenSize } from '@/hooks/use-screen-size';
import { open } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { useSession } from '@/state/session';

import { AddTicket, type AddTicketHandle } from './add-ticket';
import { useCameFrom } from './came-from';
import { CoachCosts, DeveloperList, RecentTickets } from './lists';
import { loadLivePanel, twoFactorPath, useDeveloperPanel } from './store';
import { TalkToClaude } from './talk-to-claude';

// Test builds only (GYM-93.3): a conditional require, so a release build drops the whole file.
const StandInSwitches: typeof import('./stand-in-switches').StandInSwitches | null =
  __DEV__ || process.env.EXPO_PUBLIC_TEST_BUILD === '1'
    ? // eslint-disable-next-line @typescript-eslint/no-require-imports
      require('./stand-in-switches').StandInSwitches
    : null;

export function DeveloperScreen() {
  const { isDeveloper } = useSession();
  const size = useScreenSize();
  const wide = size !== 'phone';
  const cameFrom = useCameFrom();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const formRef = useRef<AddTicketHandle>(null);
  const columnY = useRef(0);
  const formY = useRef(0);
  const { live, notice } = useDeveloperPanel();

  // Server builds: loads the tickets, people and costs from the server (does nothing with the switch off).
  useEffect(() => {
    if (isDeveloper) void loadLivePanel();
  }, [isDeveloper]);

  // Edit first: the page scrolls to the form and the cursor lands in Title (GYM-184).
  const goToForm = () => {
    scrollRef.current?.scrollTo({ y: Math.max(0, columnY.current + formY.current - spacing.lg), animated: true });
    setTimeout(() => formRef.current?.focusTitle(), 50);
  };

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.root}
      contentContainerStyle={[styles.body, wide && styles.bodyWide]}
      testID={`screen-${screens.developer.number}`}>
      {isDeveloper ? (
        <View style={styles.page}>
          <Text style={type.small} testID="dev-intro">
            {live
              ? 'Only accounts with developer status see this panel. Tickets you create here go to GitHub.'
              : 'Only accounts with developer status see this panel. Tickets here are a stand-in and stay on this device until the server is built.'}
          </Text>
          {notice ? (
            <View style={styles.notice} testID="dev-notice">
              <Text style={type.bodyBold} accessibilityRole="alert">
                {notice.text}
              </Text>
              {notice.twoFactor ? (
                <Button label="Set up two-step sign in" variant="primary" testID="dev-two-factor" onPress={() => open(twoFactorPath)} />
              ) : null}
            </View>
          ) : null}
          <View style={[styles.columns, wide && styles.columnsWide]}>
            <View
              style={[styles.column, wide && styles.columnWide]}
              onLayout={(event) => {
                columnY.current = event.nativeEvent.layout.y;
              }}>
              <TalkToClaude onEditFirst={goToForm} />
              <View
                onLayout={(event) => {
                  formY.current = event.nativeEvent.layout.y;
                }}>
                <AddTicket ref={formRef} cameFrom={cameFrom} />
              </View>
            </View>
            <View style={[styles.column, wide && styles.columnWide]}>
              <RecentTickets />
              <DeveloperList />
              <CoachCosts />
              {/* Test builds only: these switches change local stand-in values (validator finding, wave 1). */}
              {StandInSwitches ? <StandInSwitches /> : null}
            </View>
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { padding: spacing.lg, paddingBottom: spacing.xxl * 2 },
  bodyWide: { padding: spacing.xl, paddingBottom: spacing.xxl * 2 },
  page: { width: '100%', maxWidth: 1180, alignSelf: 'center', gap: spacing.lg },
  columns: { gap: spacing.lg },
  columnsWide: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xl },
  column: { gap: spacing.lg },
  columnWide: { flex: 1, minWidth: 0 },
  notice: { gap: spacing.sm },
});
