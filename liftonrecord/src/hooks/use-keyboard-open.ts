import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

/**
 * True while the on-screen keyboard is up on Android (GYM-360). A bar that floats at the bottom of a page hides while
 * it is up, so it never lies over the box being typed in. Always false on the web, and on an iPhone for now: the
 * keyboard there has not been tried.
 */
export function useKeyboardOpen(): boolean {
  const [isOpen, setIsOpen] = useState(false);
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const shown = Keyboard.addListener('keyboardDidShow', () => setIsOpen(true));
    const hidden = Keyboard.addListener('keyboardDidHide', () => setIsOpen(false));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);
  return isOpen;
}
