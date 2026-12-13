/**
 * The bottom of screen 10 (GYM-79, GYM-133, GYM-19): the quick questions, the message box, Talk, Add a video
 * and Send, with the no connection and daily limit messages. Enter in the box sends.
 */

import { useEffect, useRef, type ComponentRef } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, fonts, radius, spacing, textSize, touchTarget, type } from '@/constants/theme';

import { editDraft, maxMessageLength, send, startVideo, toggleTalk } from './actions';
import { quickQuestions } from './stand-in';
import { useCoach } from './store';

function SmallButton({
  label,
  accessibilityLabel,
  onPress,
  testID,
  primary,
  pressedState,
}: {
  label: string;
  accessibilityLabel?: string;
  onPress: () => void;
  testID: string;
  primary?: boolean;
  /** For Talk: on while listening. */
  pressedState?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      aria-pressed={pressedState}
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [
        styles.small,
        primary && styles.smallPrimary,
        pressedState && styles.smallOn,
        pressed && styles.pressed,
      ]}>
      <Text numberOfLines={1} style={[styles.smallLabel, (primary || pressedState) && { color: colors.onAccent }]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function QuickQuestions() {
  return (
    <View style={styles.quick} accessibilityLabel="Quick questions">
      {quickQuestions.map((question, index) => (
        <Pressable
          key={question}
          accessibilityRole="button"
          accessibilityLabel={`Ask: ${question}`}
          testID={`coach-quick-${index}`}
          onPress={() => send(question, { quick: true })}
          style={({ pressed }) => [styles.chip, pressed && styles.pressed]}>
          <Text numberOfLines={1} style={styles.chipLabel}>
            {question}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export function Composer() {
  const coach = useCoach();
  const input = useRef<ComponentRef<typeof TextInput>>(null);

  // Ask the coach and Change it put text in the box with the cursor after it (GYM-133, GYM-178).
  useEffect(() => {
    if (coach.focusRequest === 0) return;
    const box = input.current;
    if (!box) return;
    box.focus();
    if (Platform.OS === 'web') {
      const element = box as unknown as HTMLInputElement;
      const end = element.value?.length ?? 0;
      element.setSelectionRange?.(end, end);
    }
    // Only a new request moves the cursor, not every keystroke.
  }, [coach.focusRequest]);

  const submit = () => {
    send(coach.draft);
  };

  return (
    <View style={styles.composer} testID="coach-composer">
      {coach.offline ? (
        <Text style={styles.banner} testID="coach-offline" accessibilityRole="alert">
          No connection. The AI coach needs a connection. Your draft is kept.
        </Text>
      ) : coach.limitReached ? (
        <Text style={styles.banner} testID="coach-limit" accessibilityRole="alert">
          You have reached today&apos;s message limit. The AI coach can answer again tomorrow.
        </Text>
      ) : null}
      {coach.sending ? (
        <Text style={styles.listening} testID="coach-sending" accessibilityLiveRegion="polite">
          The AI coach is answering.
        </Text>
      ) : null}
      {coach.messagesLeft !== null && !coach.limitReached ? (
        <Text style={styles.counter} testID="coach-left">
          {coach.messagesLeft === 1 ? '1 message left today' : `${coach.messagesLeft} messages left today`}
        </Text>
      ) : null}
      {coach.listening ? (
        <Text style={styles.listening} testID="coach-listening" accessibilityLiveRegion="polite">
          Listening. Tap Talk again to stop.
        </Text>
      ) : null}
      {coach.notice ? (
        <Text style={styles.notice} testID="coach-notice" accessibilityLiveRegion="polite">
          {coach.notice}
        </Text>
      ) : null}
      <TextInput
        ref={input}
        testID="coach-input"
        accessibilityLabel="Message the AI coach"
        placeholder="Message the AI coach"
        placeholderTextColor={colors.textMuted}
        value={coach.draft}
        onChangeText={editDraft}
        maxLength={maxMessageLength}
        onSubmitEditing={submit}
        submitBehavior="submit"
        returnKeyType="send"
        style={styles.input}
      />
      {coach.draft.length >= maxMessageLength - 200 ? (
        <Text style={styles.counter} testID="coach-count" accessibilityLiveRegion="polite">
          {coach.draft.length >= maxMessageLength
            ? `${maxMessageLength} of ${maxMessageLength} characters. That is the most one message can hold.`
            : `${coach.draft.length} of ${maxMessageLength} characters`}
        </Text>
      ) : null}
      <View style={styles.actions}>
        <SmallButton
          label={coach.listening ? 'Stop' : 'Talk'}
          accessibilityLabel={coach.listening ? 'Stop listening' : 'Talk'}
          testID="coach-talk"
          pressedState={coach.listening}
          onPress={toggleTalk}
        />
        <SmallButton label="Add a video" testID="coach-video" onPress={startVideo} />
        <View style={styles.spacer} />
        <SmallButton label="Send" accessibilityLabel="Send message" testID="coach-send" primary onPress={submit} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  quick: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    minHeight: touchTarget,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipLabel: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.text },
  composer: {
    gap: spacing.sm,
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.background,
  },
  banner: {
    fontFamily: fonts.bodySemiBold,
    fontSize: textSize.body,
    color: '#FFA35C',
    backgroundColor: colors.accentSoft,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  listening: { ...type.bodyBold, color: colors.accent },
  notice: { ...type.small, color: colors.text },
  counter: { ...type.small, fontSize: 13 },
  input: {
    height: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
    paddingHorizontal: spacing.lg,
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: 16,
    minWidth: 0,
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  spacer: { flexGrow: 1 },
  small: {
    minHeight: touchTarget,
    minWidth: touchTarget,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallPrimary: { backgroundColor: colors.accent, borderColor: colors.accent },
  smallOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  smallLabel: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.text },
  pressed: { opacity: 0.7 },
});
