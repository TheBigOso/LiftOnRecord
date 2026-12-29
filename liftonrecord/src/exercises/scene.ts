/**
 * The 3D scene rules shared by the app player (src/workout/model-player.tsx) and the still pictures
 * (scripts/thumbs/render.html does the same in plain JavaScript; keep the two in step): the lights, the background,
 * and where the camera goes for Front, Side and Back so the whole movement stays in view.
 */

import type { ModelFrame, ViewAngle } from './top50';

const DEG = Math.PI / 180;
export const FIELD_OF_VIEW = 30;
/** colors.surface: the box the player sits in. */
export const SCENE_BACKGROUND = '#121212';

/** A soft sky light and one key light, so the clay body reads clearly on the dark background. */
export const SKY_LIGHT = { sky: 0xffffff, ground: 0x8f8c86, intensity: 1.5 };
export const KEY_LIGHT = { intensity: 2.1, position: [2.2, 4, 2] as [number, number, number] };

type Camera = {
  fov: number;
  aspect: number;
  near: number;
  far: number;
  position: { set: (x: number, y: number, z: number) => void };
  lookAt: (x: number, y: number, z: number) => void;
  updateProjectionMatrix: () => void;
};

/**
 * Puts the camera on the angle, as close as it can be with the box around the whole movement in view, so it never
 * needs to move while the animation plays. Yaw and pitch are in degrees, as in the library.
 */
export function placeCamera(camera: Camera, frame: ModelFrame, view: ViewAngle, aspect: number, width?: number) {
  const center = [0, 1, 2].map((i) => (frame.min[i] + frame.max[i]) / 2);
  const yaw = view.yaw * DEG;
  const pitch = view.pitch * DEG;
  const back = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)];
  // right = up x back, then up = back x right
  const rightLength = Math.hypot(back[2], back[0]) || 1;
  const right = [back[2] / rightLength, 0, -back[0] / rightLength];
  const up = [back[1] * right[2] - back[2] * right[1], back[2] * right[0] - back[0] * right[2], back[0] * right[1] - back[1] * right[0]];
  const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const tanV = Math.tan((FIELD_OF_VIEW / 2) * DEG);
  const tanH = tanV * aspect;
  let distance = 0;
  for (let i = 0; i < 8; i++) {
    const p = [
      (i & 1 ? frame.max[0] : frame.min[0]) - center[0],
      (i & 2 ? frame.max[1] : frame.min[1]) - center[1],
      (i & 4 ? frame.max[2] : frame.min[2]) - center[2],
    ];
    const z = dot(p, back);
    distance = Math.max(distance, z + Math.abs(dot(p, right)) / tanH, z + Math.abs(dot(p, up)) / tanV);
  }
  distance *= 1.06;
  if (frame.fit) {
    // The new-style models: the same framing as the demo page, far enough to fit the height and this angle's width.
    distance = Math.max((frame.fit.height + 0.35) / 2 / tanV, (width ?? frame.fit.width.front) / 2 / tanH) + 0.6;
    frame.fit.center.forEach((at, i) => (center[i] = at));
  }
  camera.fov = FIELD_OF_VIEW;
  camera.aspect = aspect;
  camera.near = distance / 50;
  camera.far = distance * 4;
  camera.position.set(center[0] + back[0] * distance, center[1] + back[1] * distance, center[2] + back[2] * distance);
  camera.lookAt(center[0], center[1], center[2]);
  camera.updateProjectionMatrix();
}
