/**
 * The gear on Pick exercises (Ryan, 2027-01-02, GYM-493): the settings of the exercise list, over the list, so closing it
 * returns to the same search, filters, picks and place. The size of the list (GYM-494), and the muscle groups picking
 * starts with (GYM-495).
 */

import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { ChoiceChip } from '@/components/choice-chip';
import { spacing, type } from '@/constants/theme';
import { allCategories } from '@/home/groups';
import { startGroupsFor, startGroupToggled } from '@/home/start-groups';
import { useGoTo } from '@/shell/navigate';
import { OverSheet } from '@/shell/over-sheet';
import { screens } from '@/shell/routes';
import { useSession } from '@/state/session';

import { ListSizeChoice } from './list-size-choice';
import { changeStartGroups } from './start-day';

export function ListSettings({ onClose }: { onClose: () => void }) {
  return (
    <OverSheet title="List settings" closeLabel="Close the list settings and go back to the exercise list" testID="list-settings" testPrefix="list-settings" onClose={onClose}>
      <ScrollView contentContainerStyle={styles.body}>
        <ListSizeChoice />
        <StartGroupsChoice />
        <WorkoutSettingsLink />
      </ScrollView>
    </OverSheet>
  );
}

function StartGroupsChoice() {
  const start = startGroupsFor(useSession().startGroups);
  const about =
    start === 'all'
      ? 'Every time you start picking, All is selected.'
      : start === 'none'
        ? 'Every time you start picking, nothing is selected. The list still shows every exercise until you choose a muscle group.'
        : 'Every time you start picking, these are selected.';
  return (
    <View style={styles.section} testID="start-groups-section">
      <Text accessibilityRole="header" style={type.heading}>
        Muscle groups selected at the start
      </Text>
      <View role="group" aria-label="Muscle groups selected at the start" style={styles.chips} testID="start-groups-chips">
        <ChoiceChip role="checkbox" label="All" on={start === 'all'} testID="start-all" onPress={() => changeStartGroups('all')} />
        <ChoiceChip role="checkbox" label="None" on={start === 'none'} testID="start-none" onPress={() => changeStartGroups('none')} />
        {allCategories.map((group) => (
          <ChoiceChip
            key={group}
            role="checkbox"
            label={group}
            on={Array.isArray(start) && start.includes(group)}
            testID={`start-${group}`}
            onPress={() => changeStartGroups(startGroupToggled(start, group))}
          />
        ))}
      </View>
      <Text accessibilityLiveRegion="polite" style={type.small} testID="start-groups-about">
        {about} What you already chose for today stays.
      </Text>
    </View>
  );
}

/** Inside the sheet, so moving on closes it first. */
function WorkoutSettingsLink() {
  const goTo = useGoTo();
  return <Button label="All workout settings" variant="secondary" testID="list-settings-more" onPress={() => goTo(`${screens.workoutSettings.path}?from=${screens.pickExercises.path}`)} />;
}

const styles = StyleSheet.create({
  body: { gap: spacing.xl, padding: spacing.lg, paddingBottom: spacing.xxl },
  section: { gap: spacing.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
