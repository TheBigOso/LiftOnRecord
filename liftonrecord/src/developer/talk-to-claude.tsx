/**
 * Talk to Claude (GYM-77 functions 2 to 4, GYM-184): the developer describes a change, Claude answers
 * with a drafted ticket, and nothing is created until Approve. Edit first moves the draft into Add a ticket.
 * The drafts are a stand-in made in the app (see draft.ts); in a server build with the switch on, the api asks
 * Claude for the draft and Approve creates the GitHub issue (developer/server.ts).
 */

import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, fonts, radius, spacing, touchTarget, type } from '@/constants/theme';

import { Section, SmallButton } from './parts';
import {
  approveDraft,
  editDraftFirst,
  sendMessage,
  setChatText,
  useDeveloperPanel,
  type ChatEntry,
} from './store';

export function TalkToClaude({ onEditFirst }: { onEditFirst: () => void }) {
  const { chat, chatText } = useDeveloperPanel();
  return (
    <Section title="Talk to Claude" testID="dev-talk">
      {chat.length === 0 ? (
        <Text style={type.small} testID="dev-chat-empty">
          Describe a change in plain words. Claude drafts a ticket, and nothing is created until you press Approve.
        </Text>
      ) : (
        <View style={styles.chat} testID="dev-chat">
          {chat.map((entry) => (
            <ChatItem key={entry.id} entry={entry} onEditFirst={onEditFirst} />
          ))}
        </View>
      )}
      <View style={styles.sendRow}>
        <TextInput
          accessibilityLabel="Message Claude"
          placeholder="Message Claude"
          placeholderTextColor={colors.textMuted}
          value={chatText}
          onChangeText={setChatText}
          onSubmitEditing={() => sendMessage()}
          blurOnSubmit={false}
          returnKeyType="send"
          testID="dev-chat-input"
          style={styles.input}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Send message"
          testID="dev-chat-send"
          onPress={() => sendMessage()}
          style={({ pressed }) => [styles.send, pressed && styles.pressed]}>
          <Text style={styles.sendText}>Send</Text>
        </Pressable>
      </View>
    </Section>
  );
}

function ChatItem({ entry, onEditFirst }: { entry: ChatEntry; onEditFirst: () => void }) {
  const { id, message, draft, state, created } = entry;
  const { live } = useDeveloperPanel();
  if (state === 'drafting' || state === 'failed') {
    return (
      <View style={styles.item} testID={`dev-chat-${id}`}>
        <View style={styles.mine}>
          <Text style={type.label}>You</Text>
          <Text style={type.body} testID={`dev-chat-${id}-message`}>
            {message}
          </Text>
        </View>
        <Text style={type.small} accessibilityLiveRegion="polite" testID={`dev-chat-${id}-${state}`}>
          {state === 'drafting' ? 'Claude is drafting a ticket.' : `No draft. ${entry.error ?? ''}`}
        </Text>
      </View>
    );
  }
  return (
    <View style={styles.item} testID={`dev-chat-${id}`}>
      <View style={styles.mine}>
        <Text style={type.label}>You</Text>
        <Text style={type.body} testID={`dev-chat-${id}-message`}>
          {message}
        </Text>
      </View>
      <View style={styles.draft} testID={`dev-chat-${id}-draft`}>
        <Text style={type.label}>{live ? 'Claude drafted a ticket' : 'Claude drafted a ticket (stand-in draft)'}</Text>
        <Text style={type.bodyBold} testID={`dev-chat-${id}-title`}>
          {draft.title}
        </Text>
        {draft.layer ? (
          <Text style={type.small} testID={`dev-chat-${id}-layer`}>
            Layer {draft.layer}
          </Text>
        ) : null}
        <Text style={type.body} testID={`dev-chat-${id}-description`}>
          {draft.description}
        </Text>
        {entry.error && state === 'waiting' ? (
          <Text style={type.small} accessibilityRole="alert" testID={`dev-chat-${id}-error`}>
            {entry.error}
          </Text>
        ) : null}
        {state === 'waiting' ? (
          <View style={styles.buttons}>
            <SmallButton
              label="Approve"
              accessibilityLabel={`Approve the draft ${draft.title}`}
              primary
              testID={`dev-chat-${id}-approve`}
              onPress={() => approveDraft(id)}
            />
            <SmallButton
              label="Edit first"
              accessibilityLabel={`Edit first: move the draft ${draft.title} into Add a ticket`}
              testID={`dev-chat-${id}-edit`}
              onPress={() => {
                editDraftFirst(id);
                onEditFirst();
              }}
            />
          </View>
        ) : (
          <Text accessibilityLiveRegion="polite" style={styles.done} testID={`dev-chat-${id}-result`}>
            {state === 'created'
              ? `Created ${created}.`
              : 'Moved to Add a ticket. Change it there and press Create ticket.'}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chat: { gap: spacing.lg },
  item: { gap: spacing.sm },
  mine: {
    alignSelf: 'flex-end',
    maxWidth: '90%',
    gap: 2,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceRaised,
  },
  draft: {
    gap: spacing.xs + 2,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.xs },
  done: { fontFamily: fonts.bodySemiBold, fontSize: 15, color: colors.accent, marginTop: spacing.xs },
  sendRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  input: {
    flex: 1,
    minWidth: 0,
    height: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surfaceRaised,
    paddingHorizontal: spacing.lg,
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: 16,
  },
  send: {
    minHeight: 52,
    minWidth: touchTarget,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.accent,
  },
  sendText: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.onAccent },
  pressed: { opacity: 0.7 },
});
