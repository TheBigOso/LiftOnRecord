/**
 * A tap on a number box selects the whole number, so typing replaces it.
 *
 * React Native's own selectTextOnFocus is not used on Android: it selects everything once more at the box's next layout,
 * and when that came after the first key, the next key replaced the first one: 230 became 30 (Ryan, 2026-12-26,
 * GYM-390). setSelection carries the count of keys typed so far, so Android drops it once typing has begun.
 */

import type { RefObject } from 'react';
import { Platform, type TextInput } from 'react-native';

type Box = RefObject<React.ComponentRef<typeof TextInput> | null>;

function selectAll(box: Box) {
  if (Platform.OS === 'web') (box.current as unknown as HTMLInputElement | null)?.select();
  // Past the end is fine: it stops at the last digit.
  else box.current?.setSelection(0, 99);
}

export const selectOnFocus = Platform.OS !== 'android';

/** For onFocus, on Android, where selectOnFocus is off. */
export function selectOnEnter(box: Box) {
  if (Platform.OS === 'android') selectAll(box);
}

/** The name of the tap on a box. */
export const tapAgain = Platform.OS === 'web' ? 'onClick' : 'onPressOut';

/** Another tap on a box where nothing is typed yet selects the number again, instead of putting the cursor in it. */
export function selectAgain(box: Box) {
  if (!box.current?.isFocused()) return;
  // On the web the click puts the cursor in after this.
  if (Platform.OS === 'web') setTimeout(() => selectAll(box), 0);
  else selectAll(box);
}
