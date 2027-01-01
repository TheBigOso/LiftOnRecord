/**
 * The screen stays on while a workout is going, and sleeps as usual after Finish or Stop (Ryan, 2027-01-01, GYM-916).
 * It only holds while the app is in front. Draws nothing.
 */

import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { useWorkoutStart } from './workout-timer';

const tag = 'workout';
const quiet = () => {};

export function KeepAwake() {
  const going = useWorkoutStart() > 0;
  useEffect(() => {
    if (!going) return;
    const hold = () => void activateKeepAwakeAsync(tag).catch(quiet);
    hold();
    // A browser lets go when its tab is hidden, so it is asked again on coming back.
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') hold();
    });
    return () => {
      listener.remove();
      deactivateKeepAwake(tag).catch(quiet);
    };
  }, [going]);
  return null;
}
