/**
 * A tap on a number box selects the whole number, so typing replaces it.
 *
 * On Android the phone itself selects it the moment the box is entered (selectTextOnFocus), and React Native then does
 * it once more at the box's next layout. When that came after the first key, the next key replaced the first one: 230
 * became 30 (Ryan, 2026-12-26, GYM-390). So selectTextOnFocus goes off as soon as the box is entered, which cancels the
 * second time. Nothing here selects later than the tap itself.
 */

import type { RefObject } from 'react';
import { Platform, type TextInput } from 'react-native';

type Box = RefObject<React.ComponentRef<typeof TextInput> | null>;

export function selectOnFocus(entered: boolean): boolean {
  return Platform.OS !== 'android' || !entered;
}

/** The name of the tap on a box. Not onPressOut: that one waits a moment, and a key can come first. */
export const tapAgain = Platform.OS === 'web' ? 'onClick' : 'onTouchEnd';

function selectAll(box: Box) {
  if (Platform.OS === 'web') (box.current as unknown as HTMLInputElement | null)?.select();
  // Past the end is fine: it stops at the last digit. The phone drops it when a key was typed in the meantime.
  else box.current?.setSelection(0, 99);
}

/** Another tap on a box where nothing is typed yet selects the number again, instead of putting the cursor in it. */
export function selectAgain(box: Box) {
  if (!box.current?.isFocused()) return;
  // On the web the click puts the cursor in after this.
  if (Platform.OS === 'web') setTimeout(() => selectAll(box), 0);
  else selectAll(box);
}
