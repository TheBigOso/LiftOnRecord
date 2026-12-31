/**
 * Looks for a workout left open for longer than 8 hours (GYM-462): when the app starts, when it comes back to the
 * front, and once a minute while it is open. A phone may stop an app in the background, so nothing can run at the
 * 8 hours exactly; the workout is closed the next time the app is looked at, with the same end time.
 */

import { usePathname } from 'expo-router';
import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { useGoTo } from '@/shell/navigate';
import { screens } from '@/shell/routes';

import { closeForgotten } from './store';

const lookEvery = 60_000;

export function AutoClose() {
  const pathname = usePathname();
  const goTo = useGoTo();
  const look = useRef(() => {});
  useEffect(() => {
    look.current = () => {
      if (!closeForgotten()) return;
      // These two would be left empty. Home says what was saved and on which day.
      if (pathname === screens.workout.path || pathname === screens.pickExercises.path) goTo(screens.home.path);
    };
  }, [pathname, goTo]);
  useEffect(() => {
    look.current();
    const timer = setInterval(() => look.current(), lookEvery);
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') look.current();
    });
    return () => {
      clearInterval(timer);
      listener.remove();
    };
  }, []);
  return null;
}
