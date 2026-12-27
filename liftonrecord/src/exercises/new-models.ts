/**
 * The new-style 3D models (red working muscles on the plain clay athlete), all inside the app: try-out build only.
 * Ten exercises share one file. Each exercise brings its motion, its equipment and a gray picture (mask) that says
 * where the skin turns red; the athlete's body and the two skin textures are shared by all of them.
 */

import { Asset } from 'expo-asset';
import { Platform } from 'react-native';
import * as THREE from 'three';
import { unzlibSync } from 'three/examples/jsm/libs/fflate.module.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

import list from '@/data/new-models.json';

import { body, clay, files, red } from './new-model-files';
import type { ModelFrame } from './top50';

type View = [number, number, number];
/** File, place in the file, clip seconds, height to center on, height to fit, sideways and depth to look at, views, and per view the parts that hide the athlete. */
type Row = [number, number, number, number, number, number, number, [View, View, View], [string[], string[], string[]]?];
const rows = list as unknown as Record<string, Row>;
const MASK = 512;

/** The file each exercise is in, for model-source.ts. */
export const newModels: Record<string, number> = Object.fromEntries(Object.entries(rows).map(([id, row]) => [id, files[row[0]]]));

export function newFrameFor(id: string): ModelFrame | undefined {
  const row = rows[id];
  if (!row) return undefined;
  const [, , clipSeconds, mid, h, x, z, [front, side, back], hiding] = row;
  const angle = ([yaw, pitch]: View) => ({ yaw, pitch });
  return {
    min: [x - 0.5, mid - h / 2, z - 0.5],
    max: [x + 0.5, mid + h / 2, z + 0.5],
    clipSeconds,
    lying: false,
    views: { front: angle(front), side: angle(side), back: angle(back) },
    // A wall, a rack or a machine in front of the athlete is drawn see-through in that view.
    seeThrough: hiding ? { front: hiding[0], side: hiding[1], back: hiding[2] } : undefined,
    fit: { center: [x, mid, z], height: h, width: { front: front[2], side: side[2], back: back[2] } },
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
  (await parse(await bytes(body))).scene.traverse((part: any) => {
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
const loadClay = skin(clay);
const loadRed = skin(red);

/** The exercise's own part of its file: the motion with the equipment, and the mask. */
async function part(id: string): Promise<[ArrayBuffer, Uint8Array]> {
  const data = await bytes(files[rows[id][0]]);
  const header = new DataView(data).getUint32(12, true);
  const text = new Uint8Array(data, 20, header);
  let json = '';
  for (let i = 0; i < text.length; i++) json += String.fromCharCode(text[i]);
  const found = (JSON.parse(json).extras.x as [string, number, number, number, number][]).find((x) => x[0] === id);
  if (!found) throw new Error('This exercise is missing from its file.');
  const at = 28 + header;
  const [, model, modelLength, mask, maskLength] = found;
  return [data.slice(at + model, at + model + modelLength), unzlibSync(new Uint8Array(data, at + mask, maskLength))];
}

/** Puts the exercise together, shaped like a loaded glb file. */
export async function loadNewModel(id: string): Promise<{ scene: any; animations: { duration: number }[] }> {
  const [athlete, [model, maskBytes], clayMap, redMap] = await Promise.all([loadBody(), part(id), loadClay(), loadRed()]);
  const gltf = await parse(model);
  const byName: Record<string, any> = {};
  gltf.scene.traverse((o: any) => {
    byName[o.name] = o;
    if (o.isMesh && o.material.metalness > 0.35) o.material.metalness = 0.35;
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
