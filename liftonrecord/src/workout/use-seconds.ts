/**
 * One clock for every running time on the screen (GYM-473, GYM-484, GYM-487). Ryan, 2027-01-01: "All three times you
 * should see be able to see moving at the same rate." They share this tick, at each whole second of the phone's clock, so
 * none can drift from the others. Nothing runs in the background; coming back to the front shows the right time at once.
 */

import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';

const listeners = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | undefined;
let front: { remove: () => void } | undefined;

function tick() {
  clearTimeout(timer);
  timer = setTimeout(tick, 1000 - (Date.now() % 1000));
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    tick();
    front = AppState.addEventListener('change', (state) => (state === 'active' ? tick() : clearTimeout(timer)));
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    clearTimeout(timer);
    front?.remove();
  };
}

const now = () => Math.floor(Date.now() / 1000) * 1000;

/** Now, in whole seconds (a Date.getTime() number). Draws the component again each second. */
export function useSeconds(): number {
  return useSyncExternalStore(subscribe, now, now);
}
