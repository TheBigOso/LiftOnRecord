/**
 * Stand-in admin mode for App team replies on comments (GYM-15.4). Test and development builds only.
 *
 * The stand-in account in test builds is Ryan's (TheBigOso#7777), so admin mode starts on there; ?admin=0 on the
 * web, or the "Admin: reply as the app team" stand-in switch on the Developer panel, turns it off. Release builds
 * and server builds never have it: there, who is the admin comes from the server (GYM-15.1), which is not built
 * yet, so nobody can reply as the App team. This gives no one any access; it only changes this device.
 */

import { Platform } from 'react-native';
import { useSyncExternalStore } from 'react';

const testBuild = __DEV__ || process.env.EXPO_PUBLIC_TEST_BUILD === '1';
const serverBuild = process.env.EXPO_PUBLIC_USE_SERVER === '1';

function startingAdmin(): boolean {
  if (!testBuild || serverBuild) return false;
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    if (new URLSearchParams(window.location.search).get('admin') === '0') return false;
  }
  return true;
}

let admin = startingAdmin();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** True when this device may reply as the App team (stand-in admin mode, test builds only). */
export function useAppTeamAdmin(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => admin,
    () => admin
  );
}

/** Stand-in switch: turns admin mode on or off. Does nothing outside test builds. */
export function setAppTeamAdmin(on: boolean) {
  if (!testBuild || serverBuild) return;
  admin = on;
  listeners.forEach((listener) => listener());
}
