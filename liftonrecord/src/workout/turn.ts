/**
 * Drag to turn the 3D model (GYM-52.1): dragging left or right on the model turns it all the way around (360
 * degrees) while it keeps playing; dragging up and down still scrolls the page. Front, Side and Back pick a straight
 * angle again. This file is only the angle maths, so it can be unit-tested without the app (turn.test.ts, run by
 * scripts/check-model-turn.py). model-player.tsx uses it for the drag and the camera, model-box.tsx for the status line.
 */

/** A drag across the whole width of the model box turns the model once around. */
export const DEGREES_PER_BOX_WIDTH = 360;

/** How far (in pixels) a finger or the mouse must move sideways before the move counts as a turn. */
export const DRAG_START = 8;

/** Any angle in degrees, as more than -180 and up to 180 (0 is straight on, as Front, Side or Back show it). */
export function wrapTurn(degrees: number): number {
  if (!Number.isFinite(degrees)) return 0;
  let angle = degrees % 360;
  if (angle <= -180) angle += 360;
  else if (angle > 180) angle -= 360;
  // Never -0, so the status line and comparisons read it as straight on.
  return angle === 0 ? 0 : angle;
}

/**
 * True when a move is a sideways drag, which turns the model. Up and down moves (and tiny moves, which are taps) are
 * left alone so the page still scrolls over the model.
 */
export function isSidewaysDrag(dx: number, dy: number): boolean {
  return Math.abs(dx) >= DRAG_START && Math.abs(dx) > Math.abs(dy);
}

/**
 * The turn after dragging `dx` pixels (right is positive) on a box `width` pixels wide, starting from `start`
 * degrees. Dragging right turns the side of the model facing you to the right, the way a turntable follows a finger.
 */
export function turnAfterDrag(start: number, dx: number, width: number): number {
  return wrapTurn(start + (dx / Math.max(width, 1)) * DEGREES_PER_BOX_WIDTH);
}

/**
 * The camera's yaw (degrees, as in the library's Front, Side and Back views) for a view turned by `turn`. The camera
 * goes round the other way, so the model seems to turn with the finger.
 */
export function cameraYaw(viewYaw: number, turn: number): number {
  return viewYaw - wrapTurn(turn);
}

/** The words for the status line: nothing when straight on, otherwise for example "turned 45° right". */
export function turnText(turn: number): string {
  const angle = Math.round(wrapTurn(turn));
  if (angle === 0) return '';
  if (Math.abs(angle) === 180) return 'turned 180°';
  return `turned ${Math.abs(angle)}° ${angle > 0 ? 'right' : 'left'}`;
}

/**
 * Which of the library's three views (Front, Side or Back) is nearest to a camera yaw, so the parts that hide the body
 * from roughly that side (a cable tower, an upright) are drawn see-through while the model is turned. A tie goes to the
 * first of front, side, back.
 */
export function nearestView<K extends string>(yaw: number, views: Record<K, { yaw: number }>, order: readonly K[]): K {
  let best = order[0];
  let distance = Number.POSITIVE_INFINITY;
  for (const key of order) {
    const d = Math.abs(wrapTurn(yaw - views[key].yaw));
    if (d < distance - 1e-9) {
      best = key;
      distance = d;
    }
  }
  return best;
}
