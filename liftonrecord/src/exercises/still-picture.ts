/**
 * Takes the small still picture of a 3D model that was just loaded (GYM-420), for exercises that ship without one: the
 * list shows it on the left of the row once the exercise is downloaded. stills.ts keeps the pictures.
 *
 * It is drawn beside the screen, in the player's own three.js renderer, halfway through the movement, from three quarters,
 * like the pictures that ship with the app (scripts/render-thumbs.py). A tiny first drawing finds where the athlete is,
 * the second one draws only that square.
 */

import * as THREE from 'three';

import { cropAround, encodePng, shrink } from './png';
import { placeCamera } from './scene';
import type { ModelFrame } from './top50';

// three.js is typed loosely in this app (src/types/three.d.ts).
const three = THREE as any;

/** The picture is 64 points wide in the list, up to 3 pixels a point. */
export const STILL_SIZE = 192;
/** Drawn twice as large and scaled down, which smooths the edges. */
const DRAWN = STILL_SIZE * 2;
const LOOK = 96;
/** Degrees turned from the front view. */
const THREE_QUARTERS = 35;

/** Draws the scene as it stands now and gives the PNG file's bytes. */
export function takeStill(renderer: any, scene: any, frame: ModelFrame): Uint8Array {
  const camera = new three.PerspectiveCamera();
  placeCamera(camera, frame, { yaw: frame.views.front.yaw + THREE_QUARTERS, pitch: frame.views.front.pitch }, 1);
  const before = renderer.getRenderTarget();
  const draw = (size: number): Uint8Array => {
    const target = new three.WebGLRenderTarget(size, size, { colorSpace: three.SRGBColorSpace });
    try {
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      const pixels = new Uint8Array(size * size * 4);
      renderer.readRenderTargetPixels(target, 0, 0, size, size, pixels);
      return pixels;
    } finally {
      renderer.setRenderTarget(before);
      target.dispose();
    }
  };
  const square = cropAround(draw(LOOK), LOOK);
  // Nothing drawn (a graphics problem on this device): no picture is better than an empty one.
  if (!square) throw new Error('The still picture came out empty.');
  camera.setViewOffset(LOOK, LOOK, square.left, square.top, square.side, square.side);
  return encodePng(shrink(draw(DRAWN), DRAWN), STILL_SIZE);
}
