import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/**
 * False while a web page is still the HTML the server sent, true once it is running
 * in the browser. Always true on a phone or tablet app.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}
