/**
 * Keyboard focus for a sheet drawn inside a screen (the QR sheet, the photo permission sheet).
 * On the web: focus moves into the sheet when it opens, Tab and Shift+Tab stay inside it,
 * Escape calls `onEscape`, and focus goes back to the control that opened it when it closes.
 * The caller makes the page behind it unreachable with useInert.
 */

import { useEffect, useRef, type ComponentRef } from 'react';
import { Platform, View } from 'react-native';

const FOCUSABLE = 'button,[role="button"],[role="switch"],[role="radio"],[role="link"],input,textarea,a[href],[tabindex]:not([tabindex="-1"])';

export function useDialogFocus(onEscape: () => void) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  const escape = useRef(onEscape);
  useEffect(() => {
    escape.current = onEscape;
  }, [onEscape]);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const box = ref.current as unknown as HTMLElement | null;
    const opener = document.activeElement as HTMLElement | null;
    const focusables = () =>
      box
        ? [...box.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
            (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-disabled') !== 'true' && el.getClientRects().length > 0
          )
        : [];
    focusables()[0]?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        escape.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const list = focusables();
      if (list.length === 0) {
        event.preventDefault();
        return;
      }
      const at = list.indexOf(document.activeElement as HTMLElement);
      if (event.shiftKey && at <= 0) {
        event.preventDefault();
        list[list.length - 1].focus();
      } else if (!event.shiftKey && (at === -1 || at === list.length - 1)) {
        event.preventDefault();
        list[0].focus();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      // After the page behind stops being inert, put focus back where the sheet was opened from.
      setTimeout(() => {
        if (opener && opener.isConnected) opener.focus();
      }, 0);
    };
  }, []);
  return ref;
}
