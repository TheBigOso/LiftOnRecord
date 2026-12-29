/**
 * Finds the parts (a wall, a rack, a bench) that stand between the camera and the athlete in the Front, Side and Back
 * view of the newer 3D models (GYM-417), so the app can draw them see-through there. Run it from liftonrecord/ for new
 * or changed models, before scripts/make-exercise-models.mjs:
 *     node scripts/find-hiding-parts.mjs [folder of new-models, default ../new-models]
 *
 * It looks from the camera at 22 joints of the athlete at four moments of the clip. A part that covers a fifth of them
 * or more gets into `hides` of new-models/list.json. The 47 machine exercises in library.json that came last are done too. Against the 471 library exercises whose parts were picked before,
 * this finds the same parts in 3 of 4 cases.
 */
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

globalThis.self = globalThis;
const from = path.resolve(process.argv[2] ?? path.join(import.meta.dirname, '../../new-models'));
const read = (name) => JSON.parse(fs.readFileSync(path.join(from, name), 'utf8'));
const write = (name, rows) => fs.writeFileSync(path.join(from, name), `[\n${rows.map((row) => JSON.stringify(row)).join(',\n')}\n]\n`);
const list = read('list.json');
const library = read('library.json');
const joints = /^(pelvis|spine|clavicle|upperarm|lowerarm|neck|head|thigh|calf|foot|root)/i;
const moments = [0, 0.25, 0.5, 0.75];
const share = 0.2;
const radians = Math.PI / 180;
const ray = new THREE.Raycaster();

function parse(file) {
  const data = fs.readFileSync(file);
  return new Promise((resolve, reject) => new GLTFLoader().parse(data.buffer.slice(data.byteOffset, data.byteOffset + data.length), '', resolve, reject));
}

/** Where the app's camera stands (placeCamera in src/exercises/scene.ts). */
function camera({ mid, h, x = 0, z = 0 }, [yaw, pitch, width]) {
  const tan = Math.tan(15 * radians);
  const distance = Math.max((h + 0.35) / 2 / tan, width / 2 / (tan * 1.2)) + 0.6;
  const flat = distance * Math.cos(pitch * radians);
  return new THREE.Vector3(x + flat * Math.sin(yaw * radians), mid + distance * Math.sin(pitch * radians), z + flat * Math.cos(yaw * radians));
}

let hidden = 0;
const work = [...list.map((row) => [row, 'models']), ...library.filter((row) => row.at).map((row) => [row, 'library'])];
for (const [row, folder] of work) {
  const { scene, animations } = await parse(path.join(from, folder, `${row.id}.glb`));
  const parts = [];
  const body = [];
  scene.traverse((o) => {
    if (o.isMesh && !o.isSkinnedMesh) {
      o.material.side = THREE.DoubleSide;
      if (o.name) parts.push(o);
    } else if (!o.isMesh && joints.test(o.name)) body.push(o);
  });
  const mixer = new THREE.AnimationMixer(scene);
  mixer.clipAction(animations[0]).play();
  const covered = { front: {}, side: {}, back: {} };
  for (const moment of moments) {
    mixer.setTime(moment * animations[0].duration);
    scene.updateMatrixWorld(true);
    for (const view of Object.keys(covered)) {
      const eye = camera(row, row.v[view]);
      for (const joint of body) {
        const way = joint.getWorldPosition(new THREE.Vector3()).sub(eye);
        // Stop just before the joint, so a bar in the hands or a pad under the back does not count.
        const far = way.length() - 0.13;
        ray.set(eye, way.normalize());
        ray.far = far;
        for (const part of new Set(ray.intersectObjects(parts, false).map((hit) => hit.object.name))) covered[view][part] = (covered[view][part] ?? 0) + 1;
      }
    }
  }
  const enough = share * body.length * moments.length;
  const hides = Object.fromEntries(Object.entries(covered).map(([view, found]) => [view, Object.keys(found).filter((part) => found[part] >= enough).sort()]));
  delete row.hides;
  if (Object.values(hides).some((found) => found.length > 0)) {
    row.hides = hides;
    hidden += 1;
  }
}
write('list.json', list);
write('library.json', library);
console.log(JSON.stringify({ exercises: work.length, withHidingParts: hidden }));
