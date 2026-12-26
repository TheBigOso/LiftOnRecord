/**
 * The Find friends card (GYM-158, GYM-159, GYM-160, GYM-162, GYM-157, GYM-20, GYM-204).
 * Top to bottom: the friend search box and its results, Friend requests, the ways to add friends (above
 * My friends, Ryan 2026-12-07), My friends, People you may know, and the plain line that nothing is shared until turned on.
 */

import { useState } from 'react';

import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { TextField } from '@/components/text-field';
import { colors, fonts, spacing, textSize, touchTarget, type } from '@/constants/theme';
import { useScreenSize } from '@/hooks/use-screen-size';
import { open } from '@/shell/navigate';
import { screens } from '@/shell/routes';
import { useSession } from '@/state/session';

import { copyInviteLink, inviteContact } from './invite';
import { personById } from './stand-in';
import {
  acceptRequest,
  blockPerson,
  declineRequest,
  nameOf,
  removeFriend,
  requestSearch,
  say,
  searchPeople,
  sendRequest,
  suggestions,
  useSocial,
  type ConsentKind,
} from './store';
import { ConfirmSheet } from './sheets';
import { Card, SectionTitle, ShowMore, SmallButton, usePaged } from './ui';

/** Accept a request; the first friend ever opens the Share with friends screen (GYM-20, GYM-163). */
function accept(id: string) {
  if (acceptRequest(id)) open(`${screens.consent.path}?kind=share`);
}

/** Long profile names with no spaces break inside the word instead of pushing the row wider. */
const breakAnywhere = (Platform.OS === 'web' ? { overflowWrap: 'anywhere' } : {}) as object;

export function FindFriends({
  onOpenFriend,
  onShowQr,
  onContactsNote,
}: {
  onOpenFriend: (id: string) => void;
  onShowQr: () => void;
  onContactsNote: () => void;
}) {
  const social = useSocial();
  const session = useSession();
  const size = useScreenSize();
  const [query, setQuery] = useState('');
  const results = searchPeople(query, session.profileName, social);
  const inBrowser = Platform.OS === 'web';
  const browserOnComputer = inBrowser && size === 'desktop';
  const people = suggestions(social);
  const [confirm, setConfirm] = useState<{ id: string; action: 'remove' | 'block' } | null>(null);
  const searchPage = usePaged(results);
  const requestPage = usePaged(social.incoming);
  const friendPage = usePaged(social.friends);
  const peoplePage = usePaged(people);

  const openConsent = (kind: ConsentKind) => open(`${screens.consent.path}?kind=${kind}`);
  const fromContacts = () => {
    // A browser cannot read phone contacts: it opens a short note instead of the consent screen (GYM-162).
    if (inBrowser) onContactsNote();
    else openConsent('contacts');
  };

  return (
    <Card testID="find-friends">
      <SectionTitle>Find friends</SectionTitle>

      <TextField
        label="Search for friends"
        placeholder="Name, name#number or email"
        value={query}
        onChangeText={(text) => {
          setQuery(text);
          // Switch on: asks the server a moment after typing stops. Switch off: nothing to ask.
          requestSearch(text);
        }}
        autoCapitalize="none"
        autoCorrect={false}
        testID="friend-search"
      />
      {query.trim().length >= 2 ? (
        <View style={styles.list} testID="search-results">
          {results.length === 0 ? (
            <Text style={type.small} testID="search-empty">
              No one matches. Check the spelling, or send an invite link.
            </Text>
          ) : (
            searchPage.shown.map((result) =>
              result.isMe ? (
                <Text key="me" style={type.small} testID="search-me">
                  {result.text}
                </Text>
              ) : (
                <View key={result.person.id} style={styles.row} testID={`search-result-${result.person.id}`}>
                  <Text style={[type.bodyBold, styles.rowName, breakAnywhere]}>{result.person.profileName}</Text>
                  <RequestButton id={result.person.id} testID={`request-${result.person.id}`} />
                </View>
              )
            )
          )}
          <ShowMore left={searchPage.left} what="people" onPress={searchPage.more} testID="more-search" />
        </View>
      ) : null}

      <View style={styles.block} testID="friend-requests">
        <SectionTitle count={social.incoming.length}>Friend requests</SectionTitle>
        {social.incoming.length === 0 ? (
          <Text style={type.small} testID="requests-empty">
            No friend requests right now.
          </Text>
        ) : (
          requestPage.shown.map((id) => (
            <View key={id} style={styles.row} testID={`request-row-${id}`}>
              <Text style={[type.bodyBold, styles.rowName, breakAnywhere]}>{nameOf(id)}</Text>
              <View style={styles.buttons}>
                <SmallButton
                  label="Accept"
                  variant="primary"
                  accessibilityLabel={`Accept the friend request from ${nameOf(id)}`}
                  testID={`req-accept-${id}`}
                  onPress={() => accept(id)}
                />
                <SmallButton
                  label="Decline"
                  accessibilityLabel={`Decline the friend request from ${nameOf(id)}`}
                  testID={`req-decline-${id}`}
                  onPress={() => declineRequest(id)}
                />
              </View>
            </View>
          ))
        )}
        <ShowMore left={requestPage.left} what="friend requests" onPress={requestPage.more} testID="more-requests" />
      </View>

      <View style={styles.block} testID="add-ways">
        <SectionTitle>Add friends</SectionTitle>
        <WayButton label="From your contacts" testID="from-contacts" onPress={fromContacts} />
        <WayButton
          label="From Facebook"
          testID="from-facebook"
          note={browserOnComputer ? 'Only finds people already on Lift On Record.' : undefined}
          onPress={() => openConsent('facebook')}
        />
        {browserOnComputer ? (
          <WayButton
            label="From Google"
            testID="from-google"
            note="Only finds people already on Lift On Record."
            onPress={() => openConsent('google')}
          />
        ) : null}
        <WayButton label="Copy an invite link" testID="copy-invite" onPress={copyInviteLink} />
        <WayButton label="Show my QR code" testID="show-qr" onPress={onShowQr} />
        <WayButton
          label="Scan a code"
          testID="scan-code"
          onPress={() => say(inBrowser ? 'Scanning a code opens the camera in the phone or tablet app.' : 'The camera opens here in the phone build.')}
        />
      </View>

      <View style={styles.block} testID="my-friends">
        <SectionTitle count={social.friends.length}>My friends</SectionTitle>
        {social.friends.length === 0 ? (
          <Text style={type.small} testID="friends-empty">
            No friends yet. Search above, or use one of the ways below.
          </Text>
        ) : (
          friendPage.shown.map((id) => (
            <View key={id} style={styles.row} testID={`friend-row-${id}`}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Open ${nameOf(id)}'s profile`}
                testID={`friend-${id}`}
                onPress={() => onOpenFriend(id)}
                style={({ pressed }) => [styles.rowName, styles.nameLink, pressed && styles.pressed]}>
                <Text style={[styles.link, breakAnywhere]}>{nameOf(id)}</Text>
              </Pressable>
              <View style={styles.buttons}>
                <SmallButton
                  label="Remove"
                  accessibilityLabel={`Remove ${nameOf(id)} from your friends`}
                  testID={`friend-remove-${id}`}
                  onPress={() => setConfirm({ id, action: 'remove' })}
                />
                <SmallButton
                  label="Block"
                  accessibilityLabel={`Block ${nameOf(id)}`}
                  testID={`friend-block-${id}`}
                  onPress={() => setConfirm({ id, action: 'block' })}
                />
              </View>
            </View>
          ))
        )}
        <ShowMore left={friendPage.left} what="friends" onPress={friendPage.more} testID="more-friends" />
      </View>

      <FinderMessages />

      {people.length > 0 ? (
        <View style={styles.block} testID="people-you-may-know">
          <SectionTitle>People you may know</SectionTitle>
          {peoplePage.shown.map((item) =>
            item.personId ? (
              <View key={item.key} style={styles.row} testID={`suggestion-${item.key}`}>
                <View style={styles.rowName}>
                  <Text style={[type.bodyBold, breakAnywhere]}>{personById(item.personId)?.profileName}</Text>
                  <Text style={type.small}>{fromLabel[item.from]}</Text>
                </View>
                <RequestButton id={item.personId} testID={`suggestion-request-${item.key}`} />
              </View>
            ) : (
              <View key={item.key} style={styles.row} testID={`suggestion-${item.key}`}>
                <View style={styles.rowName}>
                  <Text style={[type.bodyBold, breakAnywhere]}>{item.contactName}</Text>
                  <Text style={type.small}>Not on Lift On Record yet</Text>
                </View>
                <SmallButton
                  label={social.invited.includes(item.key) ? 'Invited' : 'Invite'}
                  accessibilityLabel={`Invite ${item.contactName} to Lift On Record`}
                  testID={`invite-${item.key}`}
                  onPress={() => inviteContact(item.key, item.contactName ?? '')}
                />
              </View>
            )
          )}
          <ShowMore left={peoplePage.left} what="people you may know" onPress={peoplePage.more} testID="more-suggestions" />
        </View>
      ) : null}

      <Text style={type.small} testID="privacy-line">
        Nothing is shared with friends until you turn it on in Profile, under Privacy.
      </Text>

      {confirm ? (
        <ConfirmSheet
          title={confirm.action === 'remove' ? `Remove ${nameOf(confirm.id)}?` : `Block ${nameOf(confirm.id)}?`}
          text={
            confirm.action === 'remove'
              ? 'They stop seeing anything you share. You can send a new request later.'
              : 'They stop seeing anything you share and can no longer find you or send you requests.'
          }
          action={confirm.action === 'remove' ? 'Remove' : 'Block'}
          onConfirm={() => {
            if (confirm.action === 'remove') removeFriend(confirm.id);
            else blockPerson(confirm.id);
            setConfirm(null);
          }}
          onClose={() => setConfirm(null)}
        />
      ) : null}
    </Card>
  );
}

const fromLabel: Record<ConsentKind, string> = {
  contacts: 'In your contacts',
  facebook: 'Facebook friend',
  google: 'In your Google contacts',
};

/** Send friend request: changes to show it was sent; friends only after the other person accepts. */
function RequestButton({ id, testID }: { id: string; testID: string }) {
  const social = useSocial();
  const name = nameOf(id);
  if (social.friends.includes(id)) return <Text style={styles.state}>Friends</Text>;
  if (social.incoming.includes(id)) {
    return (
      <SmallButton label="Accept" variant="primary" accessibilityLabel={`Accept the friend request from ${name}`} testID={testID} onPress={() => accept(id)} />
    );
  }
  const sent = social.sent.includes(id);
  return (
    <SmallButton
      label={sent ? 'Request sent' : 'Send request'}
      accessibilityLabel={sent ? `Friend request sent to ${name}` : `Send a friend request to ${name}`}
      variant={sent ? 'secondary' : 'primary'}
      disabled={sent}
      testID={testID}
      onPress={() => sendRequest(id)}
    />
  );
}

/** What a way of finding friends turned up, when it found nobody or was refused (wire diagram 8a). */
function FinderMessages() {
  const { finders } = useSocial();
  const lines: { key: string; text: string }[] = [];
  if (finders.contacts === 'none') lines.push({ key: 'contacts', text: 'None of your contacts use Lift On Record yet. Copy an invite link to ask them.' });
  if (finders.contacts === 'refused') lines.push({ key: 'contacts', text: 'Contacts were not used. Nothing was sent.' });
  if (finders.facebook === 'none') lines.push({ key: 'facebook', text: 'None of your Facebook friends use Lift On Record yet. Copy an invite link to ask them.' });
  if (finders.google === 'none') lines.push({ key: 'google', text: 'None of your Google contacts use Lift On Record yet. Copy an invite link to ask them.' });
  if (lines.length === 0) return null;
  return (
    <View style={styles.block}>
      {lines.map((line) => (
        <Text key={line.key} accessibilityLiveRegion="polite" style={styles.message} testID={`finder-message-${line.key}`}>
          {line.text}
        </Text>
      ))}
    </View>
  );
}

function WayButton({ label, note, testID, onPress }: { label: string; note?: string; testID: string; onPress: () => void }) {
  return (
    <View style={styles.way}>
      <SmallButton label={label} testID={testID} onPress={onPress} accessibilityLabel={note ? `${label}. ${note}` : label} style={styles.wayButton} />
      {note ? (
        <Text style={type.small} testID={`${testID}-note`}>
          {note}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  block: { gap: spacing.sm, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.line },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm, minHeight: touchTarget },
  rowName: { flexGrow: 1, flexShrink: 1, flexBasis: 140, minWidth: 0 },
  buttons: { flexDirection: 'row', gap: spacing.sm, marginLeft: 'auto' },
  nameLink: { minHeight: touchTarget, justifyContent: 'center' },
  link: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.accent },
  pressed: { opacity: 0.7 },
  state: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.textMuted, marginLeft: 'auto' },
  way: { gap: spacing.xs },
  wayButton: { alignSelf: 'stretch', alignItems: 'flex-start' },
  message: {
    fontFamily: fonts.bodySemiBold,
    fontSize: textSize.body,
    color: '#FFA35C',
    backgroundColor: colors.accentSoft,
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
});
