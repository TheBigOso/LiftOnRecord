/**
 * Copy an invite link and Invite (GYM-20.6, GYM-87). The link is a stand-in until the server makes it.
 * The app has no clipboard package yet: on the web it uses the browser's clipboard, and on a phone it
 * opens the share sheet, which has its own Copy.
 */

import { Platform, Share } from 'react-native';

import { inviteLink } from './stand-in';
import { getSocial, markInvited, say } from './store';

export function currentInviteLink(): string {
  return inviteLink(getSocial().inviteCode);
}

export async function copyInviteLink() {
  const link = currentInviteLink();
  if (Platform.OS === 'web') {
    try {
      await navigator.clipboard.writeText(link);
      say('Invite link copied.');
    } catch {
      say(`Could not copy. Your invite link: ${link}`);
    }
    return;
  }
  try {
    await Share.share({ message: link });
  } catch {
    say(`Your invite link: ${link}`);
  }
}

/** Invite a contact who is not on Lift On Record: the share sheet with the invite link (GYM-20). */
export async function inviteContact(key: string, name: string) {
  const link = currentInviteLink();
  const message = `Join me on Lift On Record: ${link}`;
  const canShare = Platform.OS !== 'web' || (typeof navigator !== 'undefined' && typeof navigator.share === 'function');
  if (canShare) {
    try {
      await Share.share({ message });
      markInvited(key);
      say(`Invite ready for ${name}.`);
      return;
    } catch {
      // The person closed the share sheet, or the browser refused: fall through to copying.
    }
  }
  if (Platform.OS === 'web') {
    try {
      await navigator.clipboard.writeText(message);
      markInvited(key);
      say(`Invite link copied. Send it to ${name}.`);
      return;
    } catch {
      // No clipboard either.
    }
  }
  say(`Send ${name} your invite link: ${link}`);
}
