/**
 * Draws the picture of one exercise in a browser, for make-pictures.py (GYM-446); never part of the app. The model is put
 * together and framed by the app's own code (new-models.ts, scene.ts), halfway through the movement, from three quarters.
 * The background and the equipment are lighter than in the player, so a machine can be recognized in a small tile.
 */

import * as THREE from 'three';

import { loadNewModel, newFrameFor } from '@/exercises/new-models';
import { KEY_LIGHT, placeCamera, SKY_LIGHT } from '@/exercises/scene';

const three = THREE as any;
const DRAWN = 512;
const LOOK = 96;
/** Turned from the front view. The first one is used, unless equipment (a wall, a car) hides much of the athlete there. */
const TURNS = [35, -35, 70, -70, 110, -110, 145, -145];
const ENOUGH = 0.6;
const BACKGROUND = '#33373c';
/** How far the equipment's own color goes toward this gray. */
const GRAY = new three.Color('#9aa3ad');
const TOWARD = 0.65;

const canvas = document.createElement('canvas');
const renderer = new three.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(DRAWN, DRAWN);
const key = new three.DirectionalLight(0xffffff, KEY_LIGHT.intensity);
key.position.set(...KEY_LIGHT.position);
const sky = new three.HemisphereLight(SKY_LIGHT.sky, SKY_LIGHT.ground, SKY_LIGHT.intensity);

const bytes = async (address: string) => {
  const answer = await fetch(address);
  if (!answer.ok) throw new Error(`${address}: ${answer.status}`);
  return answer.arrayBuffer();
};

/** The id the player gives a part (seeThroughId in model-player.tsx). */
function partId(part: any): string {
  if (part.name) return part.name;
  let group = part.parent;
  while (group && !group.name) group = group.parent;
  if (!group) return '';
  const list: any[] = [];
  group.traverse((m: any) => {
    if (m.isMesh && !m.isSkinnedMesh && !m.name) list.push(m);
  });
  return `${group.name}.${list.indexOf(part)}`;
}

/** The square around everything that differs from the background, with a margin, or null when nothing was drawn. */
function cropAround(pixels: Uint8Array, size: number): { left: number; top: number; side: number } | null {
  let [left, right, top, bottom] = [size, -1, size, -1];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const at = (y * size + x) * 4;
      if (Math.max(...[0, 1, 2].map((c) => Math.abs(pixels[at + c] - pixels[c]))) <= 18) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, size - 1 - y);
      bottom = Math.max(bottom, size - 1 - y);
    }
  }
  if (right < 0) return null;
  const side = Math.min(size, Math.max(size * 0.35, Math.max(right - left, bottom - top) * 1.12 + 1));
  const within = (middle: number) => Math.min(Math.max(middle - side / 2, 0), size - side);
  return { left: within((left + right + 1) / 2), top: within((top + bottom + 1) / 2), side };
}

const white = new three.MeshBasicMaterial({ color: '#ffffff' });
const black = new three.MeshBasicMaterial({ color: '#000000' });
/** How much of the athlete is not behind equipment, 0 to 1. See-through parts hide nothing. */
function visible(scene: any, camera: any, equipment: any[], ghosts: Set<any>): number {
  const target = new three.WebGLRenderTarget(LOOK, LOOK);
  const pixels = new Uint8Array(LOOK * LOOK * 4);
  const before = new Map<any, any>();
  const background = scene.background;
  scene.background = new three.Color('#000000');
  scene.traverse((part: any) => {
    if (!part.isMesh) return;
    before.set(part, part.material);
    part.material = part.material.muscleMask ? white : black;
  });
  const count = (hidden: (part: any) => boolean) => {
    for (const part of equipment) part.visible = !hidden(part);
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.readRenderTargetPixels(target, 0, 0, LOOK, LOOK, pixels);
    return pixels.reduce((sum, value, i) => sum + (i % 4 === 0 && value > 127 ? 1 : 0), 0);
  };
  const share = count((part) => ghosts.has(part)) / Math.max(1, count(() => true));
  renderer.setRenderTarget(null);
  target.dispose();
  for (const part of equipment) part.visible = true;
  before.forEach((material, part) => (part.material = material));
  scene.background = background;
  return share;
}

/** The picture as a PNG data address. With `onlyLook`, just the turn that would be used and how much shows at each one tried. */
(window as any).draw = async (id: string, model: string, mask: string, onlyLook = false): Promise<string> => {
  const frame = newFrameFor(id);
  if (!frame) throw new Error('not in exercise-models.json');
  const gltf = await loadNewModel(await bytes(model), await bytes(mask));
  const inFront = new Set(frame.seeThrough?.front ?? []);
  const ghosts = new Set<any>();
  const equipment: any[] = [];
  gltf.scene.traverse((part: any) => {
    if (!part.isMesh || part.material.muscleMask) return;
    equipment.push(part);
    if (part.isSkinnedMesh) return;
    if (inFront.has(partId(part))) ghosts.add(part);
  });
  gltf.scene.getObjectByName('wall')?.traverse((part: any) => part.isMesh && ghosts.add(part));
  for (const part of equipment) {
    part.material = part.material.clone();
    if (!part.isSkinnedMesh && part.material.color && part.material.name !== 'PartnerClay') {
      part.material.color.lerp(GRAY, TOWARD);
      part.material.metalness = Math.min(part.material.metalness ?? 0, 0.1);
    }
    if (ghosts.has(part)) Object.assign(part.material, { transparent: true, opacity: 0.25, depthWrite: false });
  }
  const scene = new three.Scene();
  scene.background = new three.Color(BACKGROUND);
  scene.add(sky, key, gltf.scene);
  const mixer = new three.AnimationMixer(gltf.scene);
  mixer.clipAction(gltf.animations[0]).play();
  mixer.setTime(gltf.animations[0].duration / 2);
  const camera = new three.PerspectiveCamera();
  const place = (turn: number) => placeCamera(camera, frame, { ...frame.views.front, yaw: frame.views.front.yaw + turn }, 1);
  const shares: number[] = [];
  for (const turn of TURNS) {
    place(turn);
    shares.push(visible(scene, camera, equipment, ghosts));
    if (shares[0] >= ENOUGH || shares.at(-1)! >= 0.85) break;
  }
  // The nearest turn that shows clearly more than the usual one.
  const best = Math.max(...shares);
  const turn = best > shares[0] + 0.15 ? TURNS[shares.findIndex((share) => share >= best - 0.05)] : TURNS[0];
  if (onlyLook) return JSON.stringify([turn, ...shares.map((share) => Math.round(share * 100) / 100)]);
  place(turn);
  const target = new three.WebGLRenderTarget(LOOK, LOOK, { colorSpace: three.SRGBColorSpace });
  const pixels = new Uint8Array(LOOK * LOOK * 4);
  renderer.setRenderTarget(target);
  renderer.render(scene, camera);
  renderer.readRenderTargetPixels(target, 0, 0, LOOK, LOOK, pixels);
  renderer.setRenderTarget(null);
  target.dispose();
  const square = cropAround(pixels, LOOK);
  if (!square) throw new Error('nothing was drawn');
  (camera as any).setViewOffset(LOOK, LOOK, square.left, square.top, square.side, square.side);
  renderer.render(scene, camera);
  const picture = canvas.toDataURL('image/png');
  gltf.scene.traverse((part: any) => {
    if (part.isSkinnedMesh) part.skeleton.dispose();
    else if (part.isMesh) part.geometry.dispose();
    part.material?.muscleMask?.dispose();
    part.material?.dispose?.();
  });
  return picture;
};
