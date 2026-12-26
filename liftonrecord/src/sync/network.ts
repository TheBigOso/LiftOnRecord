/**
 * Network status (GYM-18.6) from @react-native-community/netinfo. Online means connected and the internet is
 * reachable (an unknown "reachable" counts as online, so a slow first check never blocks sending; a failed send
 * is simply retried). Used by the sync engine to send the outbox when the signal comes back, and by screens
 * for the "Offline" badge.
 */

import NetInfo, { type NetInfoState } from '@react-native-community/netinfo';
import { useSyncExternalStore } from 'react';

export function isOnline(state: Pick<NetInfoState, 'isConnected' | 'isInternetReachable'>): boolean {
  return state.isConnected !== false && state.isInternetReachable !== false;
}

let online = true;
const listeners = new Set<() => void>();
let unsubscribe: (() => void) | null = null;

/** Starts listening (once). Calls `onChange` on every change of online or offline. */
export function watchNetwork(onChange?: (online: boolean) => void): () => void {
  const listener = () => onChange?.(online);
  listeners.add(listener);
  if (!unsubscribe) {
    unsubscribe = NetInfo.addEventListener((state) => {
      const next = isOnline(state);
      if (next === online) return;
      online = next;
      listeners.forEach((l) => l());
    });
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && unsubscribe) {
      unsubscribe();
      unsubscribe = null;
    }
  };
}

export function currentlyOnline() {
  return online;
}

/** For the "Offline" badge. Only listens while a screen uses it. */
export function useOnline(): boolean {
  return useSyncExternalStore(
    (notify) => watchNetwork(notify),
    () => online,
    () => true
  );
}
