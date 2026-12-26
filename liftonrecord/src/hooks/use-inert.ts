import type React from 'react';
import { useEffect, useRef } from 'react';
import { Platform, View } from 'react-native';

/**
 * On the web, takes everything inside a view out of reach while `inert` is true:
 * no clicks, no keyboard focus, and hidden from screen readers.
 * On a phone or tablet app the caller's pointerEvents and accessibility props do the same job.
 */
export function useInert(inert: boolean) {
  const ref = useRef<React.ComponentRef<typeof View>>(null);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const element = ref.current as unknown as HTMLElement | null;
    if (!element) return;
    if (inert) element.setAttribute('inert', '');
    else element.removeAttribute('inert');
  }, [inert]);
  return ref;
}
