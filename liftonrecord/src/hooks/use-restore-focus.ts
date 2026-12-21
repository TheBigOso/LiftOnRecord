/**
 * Gives keyboard focus back to the control that opened a sheet when the sheet closes (web only).
 * A react-native-web Modal closed with Escape can leave focus on the page body, so the next Space or
 * Enter does nothing. While `open` is true this remembers the opener; when it turns false (or the sheet
 * unmounts) focus goes back to the opener if it is still on the page and nothing else took focus.
 */

import { useEffect } from 'react';
import { Platform } from 'react-native';

export function useRestoreFocus(open: boolean) {
  useEffect(() => {
    if (!open || Platform.OS !== 'web' || typeof document === 'undefined') return;
    const opener = document.activeElement as HTMLElement | null;
    return () => {
      // After the Modal has gone from the page.
      setTimeout(() => {
        const now = document.activeElement;
        const lost = !now || now === document.body || !now.isConnected;
        if (lost && opener && opener !== document.body && opener.isConnected) opener.focus();
      }, 0);
    };
  }, [open]);
}
