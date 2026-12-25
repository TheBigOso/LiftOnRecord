/**
 * The three sheets that open over Social:
 * - My QR code (GYM-160): the person's own code, name and number, Make a new code, Close.
 * - A friend's profile page (GYM-161, GYM-20): only what the friend turned on, Private for the rest.
 *   It has no mockup board yet, so it is the simplest page that follows those rules.
 * - The contacts note in a web browser (GYM-162): contacts are read in the phone or tablet app.
 */

import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Avatar } from '@/components/avatar';
import { colors, fonts, radius, spacing, type } from '@/constants/theme';
import { useSession } from '@/state/session';

import { copyInviteLink } from './invite';
import { inviteLink, type Sharing } from './stand-in';
import { friendPage, loadFriendPage, nameOf, newInviteCode, useSocial } from './store';
import { Sheet } from './sheet';
import { SmallButton } from './ui';

export function QrSheet({ onClose }: { onClose: () => void }) {
  const session = useSession();
  const social = useSocial();
  const link = inviteLink(social.inviteCode);
  return (
    <Sheet title="My QR code" onClose={onClose} closeLabel="Close the QR code and go back to Social" closeTestID="qr-close" testID="qr-sheet">
      {/* Stand-in: the app has no QR code drawing package yet. The real code holds the same invite link. */}
      <View style={styles.qr} accessible accessibilityLabel={`QR code for your invite link, ${link}`} testID="qr-code">
        <Text style={styles.qrMark}>QR</Text>
        <Text style={[type.small, styles.center, styles.qrNote]}>Stand-in for the code</Text>
      </View>
      <Text style={[type.bodyBold, styles.center]} testID="qr-name">
        {session.profileName}
      </Text>
      <Text style={[type.small, styles.center]} testID="qr-link">
        {link}
      </Text>
      <Text style={[type.small, styles.center]}>A friend scans this to send you a request. You are friends once you accept.</Text>
      <SmallButton label="Make a new code" testID="qr-new" onPress={newInviteCode} accessibilityLabel="Make a new code. The old code stops working." />
      <SmallButton label="Close" variant="primary" testID="qr-close" onPress={onClose} accessibilityLabel="Close the QR code and go back to Social" />
    </Sheet>
  );
}

const parts: { key: keyof Sharing; label: string }[] = [
  { key: 'workouts', label: 'Workouts done' },
  { key: 'stats', label: 'Stats' },
  { key: 'bodyWeight', label: 'Body weight trend' },
  { key: 'photos', label: 'Progress photos' },
  { key: 'leaderboards', label: 'Leaderboards' },
];

export function FriendProfileSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const social = useSocial();
  // Switch on: what the friend turned on comes from the server. Switch off: the stand-in person.
  useEffect(() => loadFriendPage(id), [id]);
  const found = friendPage(id, social);
  const person = found?.page;
  const stillFriend = social.friends.includes(id);
  const name = found?.name ?? nameOf(id);
  return (
    <Sheet title={name} onClose={onClose} closeLabel="Back to Social" closeTestID="profile-close" testID="profile-sheet">
      <View style={styles.who}>
        <Avatar name={name} />
        <Text style={[type.bodyBold, styles.whoName]}>{name}</Text>
      </View>
      {!person || !stillFriend ? (
        <Text style={type.body} testID="profile-gone">
          This profile is not available.
        </Text>
      ) : (
        parts.map((part) => {
          const on = person.sharing[part.key];
          return (
            <View key={part.key} style={styles.part} testID={`profile-part-${part.key}`}>
              <Text style={type.label}>{part.label}</Text>
              <Text style={on ? type.body : styles.private}>{on ? (person.shown[part.key] ?? 'Shared') : 'Private'}</Text>
            </View>
          );
        })
      )}
      <SmallButton label="Back to Social" variant="primary" testID="profile-close" onPress={onClose} />
    </Sheet>
  );
}

/** Remove and Block ask first (Ryan, 2026-12-07): the action, or Cancel. */
export function ConfirmSheet({
  title,
  text,
  action,
  onConfirm,
  onClose,
}: {
  title: string;
  text: string;
  action: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Sheet title={title} onClose={onClose} closeLabel="Cancel" closeTestID="confirm-cancel" testID="confirm-sheet">
      <Text style={type.body} testID="confirm-text">
        {text}
      </Text>
      <View style={styles.pair}>
        <SmallButton label={action} variant="primary" testID="confirm-yes" onPress={onConfirm} style={styles.half} />
        <SmallButton label="Cancel" testID="confirm-cancel" onPress={onClose} style={styles.half} />
      </View>
    </Sheet>
  );
}

export function ContactsNoteSheet({ onClose }: { onClose: () => void }) {
  return (
    <Sheet title="Find friends from your contacts" onClose={onClose} closeLabel="Close the note" closeTestID="note-close" testID="note-sheet">
      {/* Wording from Ryan, 2026-12-07. */}
      <Text style={type.body} testID="note-text">
        Contacts can only be found in the phone app.
      </Text>
      <Text style={type.small}>You can still send friends your invite link.</Text>
      <SmallButton label="Copy an invite link" variant="primary" testID="note-copy" onPress={copyInviteLink} />
      <SmallButton label="Close" testID="note-close" onPress={onClose} accessibilityLabel="Close the note" />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  qr: {
    alignSelf: 'center',
    width: 200,
    height: 200,
    borderRadius: radius.md,
    backgroundColor: colors.text,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  qrMark: { fontFamily: fonts.displayBold, fontSize: 56, color: colors.onAccent },
  qrNote: { color: '#333333' },
  center: { textAlign: 'center' },
  pair: { flexDirection: 'row', gap: spacing.md },
  half: { flex: 1, flexBasis: 0 },
  who: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  whoName: { flex: 1, minWidth: 0 },
  part: { gap: 2, paddingVertical: spacing.sm, borderTopWidth: 1, borderTopColor: colors.line },
  private: { fontFamily: fonts.bodySemiBold, fontSize: 16, color: colors.textMuted },
});
