import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** How tall the on-screen keyboard is on Android, above the phone's own bottom buttons. 0 while it is down. */
function useKeyboardHeight(): number {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const shown = Keyboard.addListener('keyboardDidShow', (event) => setHeight(event.endCoordinates.height));
    const hidden = Keyboard.addListener('keyboardDidHide', () => setHeight(0));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);
  return height;
}

/**
 * True while the on-screen keyboard is up on Android (GYM-360). A bar that floats at the bottom of a page hides while
 * it is up, so it never lies over the box being typed in. Always false on the web, and on an iPhone for now: the
 * keyboard there has not been tried.
 */
export function useKeyboardOpen(): boolean {
  return useKeyboardHeight() > 0;
}

/**
 * The room to leave at the bottom of the window for Android's keyboard, 0 while it is down (GYM-360). The app draws
 * edge to edge, and then Android lays the keyboard over the window and no longer makes the window shorter. The app's
 * frame (src/shell/shell.tsx) leaves this room for every page. A Modal is a window of its own and leaves it itself.
 * Android's number leaves out the bar with the phone's own buttons, so that is added.
 */
export function useKeyboardSpace(): number {
  const height = useKeyboardHeight();
  const { bottom } = useSafeAreaInsets();
  return height > 0 ? height + bottom : 0;
}
