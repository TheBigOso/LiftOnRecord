/**
 * Reading a tap or a sideways swipe on the week strip (GYM-280 fix, 2026-12-12). Pure functions, no React.
 *
 * Why this file exists: the strip used to read `event.nativeEvent.pageX`. A web touch event has no pageX of its own
 * (the point sits in `changedTouches` or `touches`), so the distance came out as NaN, every comparison was false and
 * the code paged forward. On a touch screen in a browser that turned a plain tap on a day into a jump to next week,
 * and no swipe ever went back. `pointOf` reads the point from any of the shapes a tap arrives in (a React Native
 * touch event, a web TouchEvent, a web PointerEvent or MouseEvent) and gives null when it cannot find one, so a
 * point it cannot read can never be mistaken for a swipe.
 */

/** A swipe has to cover this many points sideways before the week moves. A tap covers almost none. */
export const swipeMin = 50;
/** And it has to be this much more sideways than up and down, so a scroll does not page the week. */
export const swipeSlope = 2;

export type Point = { x: number; y: number };

type Loose = Record<string, unknown>;

function pointIn(value: unknown): Point | null {
  if (!value || typeof value !== 'object') return null;
  const at = value as Loose;
  const x = typeof at.pageX === 'number' ? at.pageX : typeof at.clientX === 'number' ? at.clientX : null;
  const y = typeof at.pageY === 'number' ? at.pageY : typeof at.clientY === 'number' ? at.clientY : null;
  if (x === null || y === null || !Number.isFinite(x) || !Number.isFinite(y)) return null;
  return { x, y };
}

function firstTouch(value: unknown): unknown {
  if (!value || typeof value !== 'object') return null;
  const at = value as Loose;
  for (const list of [at.changedTouches, at.touches]) {
    if (Array.isArray(list) && list.length > 0) return list[0];
    // A browser's TouchList is not an array.
    if (list && typeof list === 'object' && typeof (list as Loose).length === 'number' && (list as Loose).length !== 0) {
      return (list as unknown as ArrayLike<unknown>)[0];
    }
  }
  return null;
}

/**
 * Where a tap or a release happened, or null when the event carries no point. Takes the event itself or its
 * `nativeEvent`: a React Native touch event (pageX on the event and in changedTouches), a web TouchEvent (the point
 * only in changedTouches, empty touches on the release) and a web PointerEvent or MouseEvent (pageX on the event).
 */
export function pointOf(event: unknown): Point | null {
  if (!event || typeof event !== 'object') return null;
  const native = (event as Loose).nativeEvent ?? event;
  return pointIn(firstTouch(native)) ?? pointIn(native) ?? pointIn(firstTouch(event)) ?? pointIn(event);
}

/**
 * How many weeks a move of `dx` sideways and `dy` up or down pages: -1 the week before (a swipe to the right),
 * 1 the week after (a swipe to the left), 0 for a tap, a short move, a move that is mostly up and down, or a
 * distance that is not a number. 0 is the answer whenever there is any doubt, so a tap keeps the week it is on.
 */
export function swipeStep(dx: number, dy: number): -1 | 0 | 1 {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return 0;
  if (Math.abs(dx) < swipeMin) return 0;
  if (Math.abs(dx) < Math.abs(dy) * swipeSlope) return 0;
  return dx > 0 ? -1 : 1;
}

/** The step a swipe from `from` to `to` pages, 0 when either point is missing. */
export function swipeBetween(from: Point | null, to: Point | null): -1 | 0 | 1 {
  if (!from || !to) return 0;
  return swipeStep(to.x - from.x, to.y - from.y);
}
