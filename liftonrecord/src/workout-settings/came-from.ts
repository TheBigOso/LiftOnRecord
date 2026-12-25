/**
 * Where Save goes: back to the screen Workout settings was opened from (GYM-182).
 * Kept in navigation state only, no table or field (GYM-182).
 *
 * The frame opens screens with dismissTo, which often replaces the screen underneath, so the stack alone
 * cannot always tell where the person came from. A way in can say it in the address, for example
 * /workout-settings?from=/menu (asked of the integrator for the Home Change link, the Menu and the side menu).
 * Without it: the screen underneath when there is one (Profile), else Home.
 */

import { router, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';

import { goBack, goTo } from '@/shell/navigate';
import { screenForPath, screens } from '@/shell/routes';

import { setNoteFor } from './store';

export function useReturn() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  return useCallback(() => {
    const target = typeof from === 'string' ? screenForPath(from) : undefined;
    // Never back to this screen itself, and never Pick exercises unless the person came from there (GYM-182).
    if (target && target.path !== screens.workoutSettings.path) {
      setNoteFor(target.path);
      if (target.path === screens.menu.path) router.replace(target.path);
      else goBack(target.path, screens.workoutSettings.path);
      return;
    }
    setNoteFor('*');
    if (router.canGoBack()) router.back();
    else goTo(screens.home.path, screens.workoutSettings.path);
  }, [from]);
}
