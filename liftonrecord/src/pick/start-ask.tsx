/**
 * "You have a workout going. Add these to it, or start a new one?" (Ryan, 2026-12-08).
 * Shown by every button that would start a workout from new picks while one is running: Add exercise,
 * Use this workout, and Start workout on Your workout.
 */

import { useEffect } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { colors, spacing, type } from '@/constants/theme';

type StartAskProps = {
  onAdd: () => void;
  onNew: () => void;
  onCancel: () => void;
  /** How many exercises would be added, said in the question when there are two or more (GYM-482). */
  adding?: number;
  /** Off on Pick exercises, where unchecking what was just picked is the cancel (GYM-386). Escape still works. */
  cancelButton?: boolean;
};

export function StartAsk({ onAdd, onNew, onCancel, adding = 0, cancelButton = true }: StartAskProps) {
  // Escape cancels, the same as the Cancel button (validation, GYM-90).
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onCancel]);
  return (
    <View style={styles.ask} testID="start-ask" role="alertdialog" aria-label="You have a workout going">
      <Text style={type.bodyBold}>You have a workout going. Add these{adding > 1 ? ` ${adding}` : ''} to it, or start a new one?</Text>
      <View style={styles.row}>
        <Button label="Add to my workout" variant="primary" testID="start-ask-add" style={styles.button} onPress={onAdd} />
        <Button label="Start new" variant="secondary" testID="start-ask-new" style={styles.button} onPress={onNew} />
        {cancelButton ? <Button label="Cancel" variant="quiet" testID="start-ask-cancel" style={styles.button} onPress={onCancel} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ask: { gap: spacing.sm, paddingBottom: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.line },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  // 200 wide: on a phone each button takes its own line, so Add to my workout is never cut.
  button: { flexGrow: 1, flexBasis: 200, paddingHorizontal: spacing.md },
});
