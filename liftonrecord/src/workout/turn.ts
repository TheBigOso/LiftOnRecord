/**
 * Drag to turn the 3D model (GYM-52.1): dragging left or right on the model turns it all the way around (360
 * degrees) while it keeps playing, and dragging up or down tilts it (GYM-398). Front, Side and Back pick a straight
 * angle again. This file is only the angle maths, so it can be unit-tested without the app (turn.test.ts, run by
 * scripts/check-model-turn.py). model-player.tsx uses it for the drag and the camera, model-box.tsx for the status line.
 */

/** A drag across the whole width of the model box turns the model once around. */
export const DEGREES_PER_BOX_WIDTH = 360;

/** A drag as long as the model box is wide tilts the model half around, before the limits below. */
export const TILT_PER_BOX_WIDTH = 180;

/** The camera's lowest and highest angle in degrees: a little from below, and almost straight down. It never flips. */
export const TILT_LIMITS = { low: -20, high: 85 } as const;

/** How far (in pixels) a finger or the mouse must move before the move counts as a turn and not a tap. */
export const DRAG_START = 8;

/** The library's name for the picked view. */
export const viewKey = (angle: 'Front' | 'Side' | 'Back') => (angle === 'Front' ? 'front' : angle === 'Side' ? 'side' : 'back');

/** Any angle in degrees, as more than -180 and up to 180 (0 is straight on, as Front, Side or Back show it). */
export function wrapTurn(degrees: number): number {
  if (!Number.isFinite(degrees)) return 0;
  let angle = degrees % 360;
  if (angle <= -180) angle += 360;
  else if (angle > 180) angle -= 360;
  // Never -0, so the status line and comparisons read it as straight on.
  return angle === 0 ? 0 : angle;
}

/** True when a move is a drag, in any direction. Tiny moves are taps. The page scrolls from anywhere beside the model. */
export function isDrag(dx: number, dy: number): boolean {
  return Math.hypot(dx, dy) >= DRAG_START;
}

/**
 * The turn after dragging `dx` pixels (right is positive) on a box `width` pixels wide, starting from `start`
 * degrees. Dragging right turns the side of the model facing you to the right, the way a turntable follows a finger.
 */
export function turnAfterDrag(start: number, dx: number, width: number): number {
  return wrapTurn(start + (dx / Math.max(width, 1)) * DEGREES_PER_BOX_WIDTH);
}

/**
 * The tilt after dragging `dy` pixels (down is positive), starting from `start` degrees. 0 is the view's own height
 * angle, `viewPitch`. Dragging down brings the top of the model toward you, so you look at it from above.
 */
export function tiltAfterDrag(start: number, dy: number, width: number, viewPitch: number): number {
  const pitch = viewPitch + start + (dy / Math.max(width, 1)) * TILT_PER_BOX_WIDTH;
  return Math.min(TILT_LIMITS.high, Math.max(TILT_LIMITS.low, pitch)) - viewPitch;
}

/** The words for the status line: nothing at the view's own height angle, otherwise for example "seen 45° from above". */
export function tiltText(tilt: number, viewPitch: number): string {
  if (Math.round(tilt) === 0) return '';
  const pitch = Math.round(viewPitch + tilt);
  if (pitch === 0) return 'seen straight on';
  return `seen ${Math.abs(pitch)}° from ${pitch > 0 ? 'above' : 'below'}`;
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
