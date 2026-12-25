/**
 * The phone's own back button, or the back swipe, on Android (GYM-248.3). The rules are in back-trail.ts (phoneBack).
 * Android asks the newest listener first, and the shell's is newer than the router's, so the router's own guess is
 * only used where phoneBack leaves it to the phone. Sheets drawn in a Modal close themselves (onRequestClose).
 * Android only: the web's back button is the browser's, and an iPhone has none.
 */

import { usePathname } from 'expo-router';
import { useEffect } from 'react';
import { BackHandler, Platform } from 'react-native';

import { yourWorkoutPage } from '@/pick/your-workout/page-switch';
import { getSession, setSession } from '@/state/session';

import { phoneBack } from './back-trail';
import { goBack } from './navigate';
import { screenForPath } from './routes';

/** Used once, by the shell. */
export function usePhoneBack() {
  const pathname = usePathname();
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      const session = getSession();
      // With Your workout off (GYM-327) that step shows the exercise step, so it goes back from there.
      const pickStep = session.pickStep === 'workout' && !yourWorkoutPage() ? 'exercises' : session.pickStep;
      const back = phoneBack(screenForPath(pathname), { ...session, pickStep });
      if (!back) return false;
      if ('path' in back) goBack(back.path, pathname);
      else setSession({ pickStep: back.pickStep });
      return true;
    });
    return () => sub.remove();
  }, [pathname]);
}

/** For a sheet drawn in the page and not in a Modal: the phone's back button closes it first. */
export function useCloseOnPhoneBack(onClose: () => void) {
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [onClose]);
}
