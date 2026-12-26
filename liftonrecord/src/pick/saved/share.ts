/**
 * Share on the saved workout detail screen (GYM-249). STAND-IN for the share link and QR code of GYM-25, which
 * need the shared_items table: until then it shares the workout as text, the same way Invite does
 * (src/social/invite.ts). On a phone, and in a browser that has one, it opens the share sheet; else it copies the
 * text. No package is added. Weights are left out (GYM-25).
 */

import { Platform, Share } from 'react-native';

import { shareText } from './detail-text';
import type { SavedWorkout } from './saved-store';

export type ShareResult = { ok: boolean; message: string };

export async function shareSaved(workout: SavedWorkout): Promise<ShareResult> {
  return shareAsText(shareText(workout));
}

/**
 * Share any workout text the same way (GYM-253 shares a workout just finished from Stats): the share sheet on a
 * phone, the browser's share sheet where it has one, else the clipboard. One place, so every Share in the app
 * says the same thing.
 */
export async function shareAsText(message: string): Promise<ShareResult> {
  const canShare = Platform.OS !== 'web' || (typeof navigator !== 'undefined' && typeof navigator.share === 'function');
  if (canShare) {
    try {
      await Share.share({ message });
      return { ok: true, message: 'Shared as text. Weights are left out.' };
    } catch {
      // The person closed the share sheet, or the browser refused: fall through to copying.
    }
  }
  if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(message);
      return { ok: true, message: 'Copied as text, ready to paste. Weights are left out.' };
    } catch {
      // No clipboard either.
    }
  }
  return { ok: false, message: 'Could not share from here. Share links are coming soon.' };
}
