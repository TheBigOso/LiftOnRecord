/**
 * Tapping away from an open set closes it (Ryan, 2026-12-26, GYM-377). Only a tap counts: a scroll or a swipe that
 * starts beside the set closes nothing. The tap is noticed when the finger lifts and acts a moment later, so the
 * button under it is pressed before the page moves.
 */

import { useEffect, useRef } from 'react';
import { Platform, type GestureResponderEvent } from 'react-native';

/** A finger that moved further than this was scrolling or swiping. */
const slack = 10;

let start = { x: 0, y: 0 };
let inside = false;
/** Each gives back what to do for the set that is open now. */
const listeners = new Set<() => () => void>();

/** Phones: on the part of the page where a tap closes the open set. */
export const tapAwayArea: { onTouchStart?: (e: GestureResponderEvent) => void; onTouchEnd?: (e: GestureResponderEvent) => void } =
  Platform.OS === 'web'
    ? {}
    : {
        onTouchStart: (e: GestureResponderEvent) => {
          start = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY };
        },
        onTouchEnd: (e: GestureResponderEvent) => {
          const wasInside = inside;
          inside = false;
          const still = Math.hypot(e.nativeEvent.pageX - start.x, e.nativeEvent.pageY - start.y) <= slack;
          if (!still || wasInside) return;
          // Taken now: it closes the set that is open at the tap, not one the tap itself opens.
          const away = [...listeners].map((listener) => listener());
          setTimeout(() => away.forEach((close) => close()), 50);
        },
      };

/** Phones: on the open set, on the one-tap buttons of the other sets (GYM-916), and on the 3D model, which has a tap of
    its own. Their touch end comes before the page's. */
export const tapInside: { onTouchEnd?: () => void } =
  Platform.OS === 'web'
    ? {}
    : {
        onTouchEnd: () => {
          inside = true;
        },
      };

/** Calls `onAway` after a tap on the Workout page outside the open set, whose test id is `openId` ('' when it is closed). */
export function useTapAway(openId: string, onAway: () => void) {
  const latest = useRef(onAway);
  useEffect(() => {
    latest.current = onAway;
  });
  useEffect(() => {
    if (!openId) return;
    const away = () => latest.current;
    if (Platform.OS !== 'web') {
      listeners.add(away);
      return () => {
        listeners.delete(away);
      };
    }
    let from = { x: 0, y: 0 };
    const down = (e: PointerEvent) => {
      from = { x: e.clientX, y: e.clientY };
    };
    const click = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (!target?.closest?.('[data-testid="workout-swipe"]') || target.closest(`[data-testid="${openId}"], [data-testid="model-drag"], [data-testid^="set-tick-"], [data-testid^="set-quick-"]`)) return;
      // A click made with the keyboard has no place of its own, so only a mouse or finger can have dragged.
      if (e.detail > 0 && Math.hypot(e.clientX - from.x, e.clientY - from.y) > slack) return;
      // After the button under it has done its work.
      setTimeout(away(), 0);
    };
    document.addEventListener('pointerdown', down, true);
    document.addEventListener('click', click, true);
    return () => {
      document.removeEventListener('pointerdown', down, true);
      document.removeEventListener('click', click, true);
    };
  }, [openId]);
}
