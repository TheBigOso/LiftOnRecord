/**
 * Keeping the number keyboard up while a set is added (Ryan, 2026-12-30, GYM-440).
 */

import { Keyboard, Platform, TextInput } from 'react-native';

/** The cursor is in a number box and, on a phone, the keyboard is up. */
export function typingNow(): boolean {
  if (Platform.OS === 'web') return typeof document !== 'undefined' && document.activeElement?.tagName === 'INPUT';
  return Keyboard.isVisible() && TextInput.State.currentlyFocusedInput() !== null;
}

/** Around a button that leaves the cursor where it is. Only a browser takes it away when a button is pressed. */
export const keepsCursor: object = Platform.OS === 'web' ? { onMouseDown: (e: { preventDefault: () => void }) => e.preventDefault() } : {};
