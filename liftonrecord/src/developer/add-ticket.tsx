/**
 * Add a ticket (GYM-77 functions 5 and 6, GYM-184): title, "What should happen?", one kind,
 * the switch to attach the screen the developer came from, and Create ticket.
 * Stand-in: the ticket only joins Recent tickets on this device; the server makes the GitHub issue later.
 */

import { forwardRef, useImperativeHandle, useRef } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { TextField, type TextFieldHandle } from '@/components/text-field';
import { colors, fonts, radius, spacing, textSize, type } from '@/constants/theme';

import { ChoiceButton, Section, SwitchRow } from './parts';
import { type TicketKind } from './stand-in';
import { createTicket, setForm, useDeveloperPanel } from './store';

const kinds: TicketKind[] = ['Bug', 'Change', 'New idea'];

export type AddTicketHandle = { focusTitle: () => void };

export const AddTicket = forwardRef<AddTicketHandle, { cameFrom: string }>(function AddTicket(
  { cameFrom },
  ref
) {
  const { form, formMessage } = useDeveloperPanel();
  const titleRef = useRef<TextFieldHandle>(null);
  useImperativeHandle(ref, () => ({ focusTitle: () => titleRef.current?.focus() }), []);

  return (
    <Section title="Add a ticket" testID="dev-add">
      <TextField
        ref={titleRef}
        label="Title"
        placeholder="Short name for the ticket"
        value={form.title}
        onChangeText={(title) => setForm({ title })}
        testID="dev-title"
      />
      <View style={styles.field}>
        <Text style={type.label}>What should happen?</Text>
        <TextInput
          accessibilityLabel="What should happen?"
          placeholder="Describe it in plain words"
          placeholderTextColor={colors.textMuted}
          multiline
          value={form.description}
          onChangeText={(description) => setForm({ description })}
          testID="dev-description"
          style={styles.area}
        />
      </View>
      <View style={styles.field}>
        <Text style={type.label} nativeID="dev-kind-label">
          Kind
        </Text>
        <View role="radiogroup" aria-labelledby="dev-kind-label" style={styles.kinds} testID="dev-kinds">
          {kinds.map((kind) => (
            <ChoiceButton
              key={kind}
              label={kind}
              on={form.kind === kind}
              onPress={() => setForm({ kind })}
              testID={`dev-kind-${kind.toLowerCase().replace(' ', '-')}`}
            />
          ))}
        </View>
      </View>
      <SwitchRow
        label="Attach the screen I was on"
        detail={form.attachScreen ? `Sends a screenshot and the name: ${cameFrom}` : 'Sends no screenshot and no screen name'}
        on={form.attachScreen}
        onChange={(attachScreen) => setForm({ attachScreen })}
        testID="dev-attach"
      />
      <Button label="Create ticket" variant="primary" testID="dev-create" onPress={() => createTicket(cameFrom)} />
      {formMessage ? (
        <Text
          accessibilityLiveRegion="polite"
          accessibilityRole={formMessage.tone === 'error' ? 'alert' : undefined}
          style={[styles.message, formMessage.tone === 'done' && styles.messageDone]}
          testID="dev-form-message">
          {formMessage.text}
        </Text>
      ) : null}
    </Section>
  );
});

const styles = StyleSheet.create({
  field: { gap: spacing.xs + 2 },
  area: {
    minHeight: 120,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: 16,
    textAlignVertical: 'top',
  },
  kinds: { flexDirection: 'row', gap: spacing.sm },
  message: {
    fontFamily: fonts.bodySemiBold,
    fontSize: textSize.body,
    color: '#FFA35C',
    backgroundColor: colors.accentSoft,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  messageDone: { color: colors.text, backgroundColor: colors.surfaceRaised },
});
