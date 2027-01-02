/**
 * How big the exercises on Pick exercises are (GYM-448). One setting in two places (Ryan, 2027-01-02, GYM-494): Workout
 * settings and the gear on Pick exercises. It changes right away.
 */

import { StyleSheet, Text, View } from 'react-native';

import { ChoiceChip } from '@/components/choice-chip';
import { spacing, type } from '@/constants/theme';
import { setSession, useSession } from '@/state/session';

import { listSizeFor, listSizes } from './list-size';

export function ListSizeChoice() {
  const size = listSizeFor(useSession().exerciseListSize);
  return (
    <View style={styles.section} testID="list-size-section">
      <Text accessibilityRole="header" style={type.heading}>
        Exercise list
      </Text>
      <View accessibilityRole="radiogroup" aria-label="Exercise list" style={styles.chips} testID="list-size-chips">
        {listSizes.map(({ key, label, about }) => (
          <ChoiceChip key={key} role="radio" label={label} spoken={`${label}. ${about}`} on={key === size} testID={`list-size-${key}`} onPress={() => setSession({ exerciseListSize: key })} />
        ))}
      </View>
      <Text accessibilityLiveRegion="polite" style={type.small} testID="list-size-about">
        {listSizes.find((item) => item.key === size)?.about} Changes right away.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
