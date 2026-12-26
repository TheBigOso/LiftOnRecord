/**
 * Swiping between today's exercises on the Workout page (GYM-349): the page follows the finger, slides away and the
 * next one slides in. The rules are in swipe-exercise.ts. The 3D figure and the time range slider sit deeper and take
 * their own sideways drags first.
 */

import { useEffect, useRef, useState, type RefObject } from 'react';
import { AccessibilityInfo, Animated, Keyboard, PanResponder, Platform, type View } from 'react-native';

import { swipeOffset, swipeStarts, swipeStep } from './swipe-exercise';

const useNativeDriver = Platform.OS !== 'web';
/** On the web: parts of the page with a sideways drag of their own. */
const ownDrag = '[data-testid="model-drag"], [data-testid="jump-chips"], [role="slider"], input, textarea, iframe';

export function useExerciseSwipe({
  page,
  index,
  count,
  width,
  onStep,
}: {
  /** The part of the page that moves. */
  page: RefObject<React.ComponentRef<typeof View> | null>;
  /** The exercise on screen among today's picks; -1 when it is not one of them, and then nothing swipes. */
  index: number;
  count: number;
  width: number;
  onStep: (step: 1 | -1) => void;
}) {
  const [x] = useState(() => new Animated.Value(0));
  const [stillMotion, setStillMotion] = useState(false);
  useEffect(() => {
    let live = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((on) => {
      if (live) setStillMotion(on);
    });
    return () => {
      live = false;
    };
  }, []);

  /** True while the page slides away, so a second drag cannot skip an exercise. */
  const leaving = useRef(false);
  const settle = () => Animated.spring(x, { toValue: 0, useNativeDriver, speed: 22, bounciness: 9 }).start();
  const actions = {
    wants: (dx: number, dy: number) => index >= 0 && !leaving.current && swipeStarts(dx, dy),
    // A number still being typed is kept before the page changes.
    begin: () => Keyboard.dismiss(),
    move: (dx: number) => x.setValue(swipeOffset(dx, index, count)),
    end: (dx: number, speed: number) => {
      const step = swipeStep(dx, speed, width, index, count);
      if (step === 0) return settle();
      if (stillMotion) {
        x.setValue(0);
        return onStep(step);
      }
      leaving.current = true;
      Animated.timing(x, { toValue: -step * width, duration: 130, useNativeDriver }).start(() => {
        leaving.current = false;
        onStep(step);
        x.setValue(step * width);
        Animated.timing(x, { toValue: 0, duration: 170, useNativeDriver }).start();
      });
    },
    cancel: settle,
  };
  const latest = useRef(actions);
  useEffect(() => {
    latest.current = actions;
  });

  // On phones the responder system carries the drag. It only asks once a finger moves sideways, so taps and scrolling
  // are left alone, and a swipe may start on a button.
  // eslint-disable-next-line react-hooks/refs -- these run on touches, never while rendering
  const [responder] = useState(() =>
    PanResponder.create({
      onMoveShouldSetPanResponder: (_event, g) => latest.current.wants(g.dx, g.dy),
      onPanResponderGrant: () => latest.current.begin(),
      onPanResponderMove: (_event, g) => latest.current.move(g.dx),
      onPanResponderRelease: (_event, g) => latest.current.end(g.dx, g.vx),
      // Taken over by the page's own scrolling: what was swiped so far still counts (GYM-381).
      onPanResponderTerminate: (_event, g) => latest.current.end(g.dx, g.vx),
      onPanResponderTerminationRequest: () => false,
    })
  );

  // On the web pointer listeners do it, for touch, pens and the mouse (the same as the 3D figure, model-player.tsx).
  const active = index >= 0;
  useEffect(() => {
    const node = page.current as unknown as HTMLElement | null;
    if (Platform.OS !== 'web' || !active || !node) return;
    let swipedAt = 0;
    const onDown = (down: PointerEvent) => {
      if (down.pointerType === 'mouse' && down.button !== 0) return;
      if ((down.target as Element).closest(ownDrag)) return;
      let swiping = false;
      let before = { x: down.clientX, at: down.timeStamp };
      let speed = 0;
      const onMove = (move: PointerEvent) => {
        if (move.pointerId !== down.pointerId) return;
        const dx = move.clientX - down.clientX;
        if (!swiping) {
          if (!latest.current.wants(dx, move.clientY - down.clientY)) return;
          swiping = true;
          latest.current.begin();
          window.getSelection()?.removeAllRanges();
        }
        speed = (move.clientX - before.x) / Math.max(1, move.timeStamp - before.at);
        before = { x: move.clientX, at: move.timeStamp };
        latest.current.move(dx);
        move.preventDefault();
      };
      const stop = (up: PointerEvent) => {
        if (up.pointerId !== down.pointerId) return;
        window.removeEventListener('pointermove', onMove, true);
        window.removeEventListener('pointerup', stop, true);
        window.removeEventListener('pointercancel', stop, true);
        if (!swiping) return;
        swipedAt = Date.now();
        if (up.type === 'pointercancel') latest.current.cancel();
        else latest.current.end(up.clientX - down.clientX, speed);
      };
      window.addEventListener('pointermove', onMove, true);
      window.addEventListener('pointerup', stop, true);
      window.addEventListener('pointercancel', stop, true);
    };
    // A mouse drag ends in a click as well, which must not press the button it started on.
    const onClick = (event: MouseEvent) => {
      if (Date.now() - swipedAt > 300) return;
      event.stopPropagation();
      event.preventDefault();
    };
    // A mouse drag that starts on a picture would drag the picture instead, and the swipe would stop.
    const onDragStart = (event: DragEvent) => event.preventDefault();
    node.addEventListener('dragstart', onDragStart);
    node.addEventListener('pointerdown', onDown);
    node.addEventListener('click', onClick, true);
    return () => {
      node.removeEventListener('dragstart', onDragStart);
      node.removeEventListener('pointerdown', onDown);
      node.removeEventListener('click', onClick, true);
    };
  }, [active, page]);

  return { x, handlers: Platform.OS === 'web' ? {} : responder.panHandlers };
}
