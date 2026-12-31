/**
 * Tapping outside the search box on Pick exercises closes the keyboard (Ryan, 2026-12-30, GYM-433). The button under the
 * finger still gets its tap, and what is typed stays. Only a tap counts: scrolling takes the touch away before it ends.
 */

import { Keyboard, type GestureResponderEvent } from 'react-native';

/** On everything around the search box. */
export const keyboardAway = { onTouchEnd: () => Keyboard.dismiss() };

/** Around the search box itself, so tapping it, or its Clear, keeps the keyboard. */
export const keyboardStays = { onTouchEnd: (event: GestureResponderEvent) => event.stopPropagation() };
