/**
 * The 3D model of every exercise (GYM-417): the plain clay athlete with the working muscles in red. An exercise is two
 * small files, its movement with the equipment and its mask, a gray picture that says where the skin turns red. The
 * athlete's body and the two skins are the same for all of them and ship with the app (assets/exercise-body).
 * src/data/exercise-models.json, made by scripts/make-exercise-models.mjs, lists the files, their size and check code
 * and the camera.
 */

import { Asset } from 'expo-asset';
import { Platform } from 'react-native';
import * as THREE from 'three';
import { unzlibSync } from 'three/examples/jsm/libs/fflate.module.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

import type { ExerciseFiles } from './model-core';
import type { ModelFrame } from './top50';

/** Yaw, pitch and the width to fit. */
type View = [number, number, number];
/** In library/ (1) or models/ (0), or the path without its ending when a corrected model has a new file name, then size and check code of the movement and of the mask, clip seconds, height to center on, height to fit, sideways and depth to look at, the views (only the width where the angle is the usual one), and per view the parts that hide the athlete. */
type Row = [
  library: number | string,
  bytes: number,
  code: string,
  maskBytes: number,
  maskCode: string,
  seconds: number,
  mid: number,
  height: number,
  x: number,
  z: number,
  views: [number | View, number | View, number | View],
  hiding?: [string[], string[], string[]],
];
const MASK = 512;

let rows: Record<string, Row> | null = null;
/** Read the first time an exercise is opened: the list is big and the exercise lists don't need it. */
function rowFor(id: string): Row | undefined {
  rows ??= require('@/data/exercise-models.json') as Record<string, Row>;
  return Object.hasOwn(rows, id) ? rows[id] : undefined;
}

/** The two files of an exercise, for model-source.ts. A mask's own slug ("push-up.mask") has none. */
export function filesFor(id: string): ExerciseFiles | undefined {
  const row = rowFor(id);
  if (!row) return undefined;
  const [library, bytes, code, maskBytes, maskCode] = row;
  const path = typeof library === 'string' ? library : `${library ? 'library' : 'models'}/${id}`;
  return {
    model: { slug: id, path: `${path}.glb`, bytes, sha256: code },
    mask: { slug: `${id}.mask`, path: `${path}.mask`, bytes: maskBytes, sha256: maskCode },
  };
}

const angle = (view: number | View, yaw: number, pitch: number) => (typeof view === 'number' ? { yaw, pitch, width: view } : { yaw: view[0], pitch: view[1], width: view[2] });

export function newFrameFor(id: string): ModelFrame | undefined {
  const row = rowFor(id);
  if (!row) return undefined;
  const [, , , , , clipSeconds, mid, height, x, z, views, hiding] = row;
  const front = angle(views[0], 0, 8);
  const side = angle(views[1], 90, 6);
  const back = angle(views[2], 180, 14);
  return {
    min: [x - 0.5, mid - height / 2, z - 0.5],
    max: [x + 0.5, mid + height / 2, z + 0.5],
    clipSeconds,
    lying: false,
    views: { front, side, back },
    // A wall, a rack or a machine in front of the athlete is drawn see-through in that view.
    seeThrough: hiding ? { front: hiding[0], side: hiding[1], back: hiding[2] } : undefined,
    fit: { center: [x, mid, z], height, width: { front: front.width, side: side.width, back: back.width } },
  };
}

// three.js is typed loosely in this app (src/types/three.d.ts), so the scene graph is too.
const three = THREE as any;

const address = (module: number) => (Platform.OS === 'web' ? Asset.fromModule(module).uri : (module as unknown as string));

function bytes(module: number): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const loader = new three.FileLoader();
    loader.setResponseType('arraybuffer');
    loader.load(address(module), resolve, undefined, reject);
  });
}

function parse(data: ArrayBuffer): Promise<any> {
  return new Promise((resolve, reject) => new (GLTFLoader as any)().parse(data, '', resolve, reject));
}

/** Keeps a finished load for the next exercise, and forgets a failed one so Try again really tries again. */
function once<T>(load: () => Promise<T>): () => Promise<T> {
  let kept: Promise<T> | null = null;
  return () =>
    (kept ??= load().catch((problem) => {
      kept = null;
      throw problem;
    }));
}

const loadBody = once(async () => {
  let mesh: any;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const file = require('@/assets/exercise-body/body.glb') as number;
  (await parse(await bytes(file))).scene.traverse((part: any) => {
    if (part.isSkinnedMesh) mesh = part;
  });
  return mesh;
});

const skin = (module: number) =>
  once(
    () =>
      new Promise<any>((resolve, reject) =>
        new three.TextureLoader().load(
          address(module),
          (texture: any) => {
            texture.flipY = false;
            texture.colorSpace = three.SRGBColorSpace;
            resolve(texture);
          },
          undefined,
          reject
        )
      )
  );
const loadClay = skin(require('@/assets/exercise-body/clay.jpg'));
const loadRed = skin(require('@/assets/exercise-body/red.jpg'));

/** Puts the exercise together from its two files, shaped like a loaded glb file. */
export async function loadNewModel(model: ArrayBuffer, squeezedMask: ArrayBuffer): Promise<{ scene: any; animations: { duration: number }[] }> {
  const [athlete, gltf, clayMap, redMap] = await Promise.all([loadBody(), parse(model), loadClay(), loadRed()]);
  const maskBytes = unzlibSync(new Uint8Array(squeezedMask));
  const byName: Record<string, any> = {};
  gltf.scene.traverse((o: any) => {
    byName[o.name] = o;
    if (!o.isMesh) return;
    // A partner is the same plain clay athlete, with no red.
    if (o.material.name === 'PartnerClay') {
      o.material.map = clayMap;
      o.material.needsUpdate = true;
    }
    if (o.material.metalness > 0.35) o.material.metalness = 0.35;
  });
  // Four channels, not one: on Ryan's Pixel the one-channel picture seems to read as empty, so no muscle turned red (#1128).
  const pixels = new Uint32Array(maskBytes.length);
  for (let i = 0; i < pixels.length; i++) pixels[i] = maskBytes[i] * 0x01010101;
  const mask = new three.DataTexture(new Uint8Array(pixels.buffer), MASK, MASK, three.RGBAFormat);
  mask.magFilter = three.LinearFilter;
  mask.minFilter = three.LinearFilter;
  mask.needsUpdate = true;
  const material = athlete.material.clone();
  material.map = clayMap;
  // Kept on the material so the player's clean-up frees them with it.
  material.redMap = redMap;
  material.muscleMask = mask;
  material.onBeforeCompile = (shader: any) => {
    shader.uniforms.redMap = { value: redMap };
    shader.uniforms.muscleMask = { value: mask };
    shader.fragmentShader =
      'uniform sampler2D redMap;\nuniform sampler2D muscleMask;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        'diffuseColor *= mix(texture2D(map, vMapUv), texture2D(redMap, vMapUv), texture2D(muscleMask, vMapUv).r);'
      );
  };
  const mesh = new three.SkinnedMesh(athlete.geometry, material);
  mesh.bind(new three.Skeleton(athlete.skeleton.bones.map((bone: any) => byName[bone.name]), athlete.skeleton.boneInverses), new three.Matrix4());
  gltf.scene.add(mesh);
  gltf.scene.traverse((o: any) => {
    if (o.isMesh) o.frustumCulled = false;
  });
  return gltf;
}
