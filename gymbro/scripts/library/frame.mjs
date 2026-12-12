// Measures the framing of one exercise model for the 3D player: the box around the whole movement, the Front, Side and
// Back camera angles worked out from the body, and the parts that stand in front of the body in each angle.
//
// The same rules as scripts/thumbs/render.html, which measured the top 250 in headless Chrome (GYM-238, GYM-242); this
// file runs them in plain Node with no browser and no drawing, so the whole library can be measured. Keep the two in
// step. scripts/make-library-models.mjs calls it for every exercise; `--verify` there compares it with the top 250's
// stored frames.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const DEG = Math.PI / 180;
const FIELD_OF_VIEW = 30;

/** Puts the camera on the yaw and pitch angle, as close as it can be with the whole box in view (src/exercises/scene.ts). */
function place(camera, box, yaw, pitch, aspect) {
  const center = box.getCenter(new THREE.Vector3());
  const back = new THREE.Vector3(Math.sin(yaw * DEG) * Math.cos(pitch * DEG), Math.sin(pitch * DEG), Math.cos(yaw * DEG) * Math.cos(pitch * DEG));
  const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), back).normalize();
  const up = new THREE.Vector3().crossVectors(back, right);
  const tanV = Math.tan((camera.fov / 2) * DEG), tanH = tanV * aspect;
  let dist = 0;
  for (let i = 0; i < 8; i++) {
    const p = new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(center);
    const z = p.dot(back);
    dist = Math.max(dist, z + Math.abs(p.dot(right)) / tanH, z + Math.abs(p.dot(up)) / tanV);
  }
  dist *= 1.06;
  camera.aspect = aspect;
  camera.position.copy(center).addScaledVector(back, dist);
  camera.near = dist / 50; camera.far = dist * 4;
  camera.lookAt(center);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
}

const DECLINE_KNEES = 0.3; // metres the knees (calf_r) sit above neck_01
const DECLINE_FEET = 0.3; // metres both feet stay above the floor
const DECLINE_PELVIS = 0.12; // metres the pelvis rises above neck_01 at some moment (the trunk tilts head down)
const DECLINE_PITCH = 50;
/** True at a moment when the knees are well above the neck and both feet are off the floor (a decline bench). */
function legsRaised(root) {
  const y = (name) => root.getObjectByName(name)?.getWorldPosition(new THREE.Vector3()).y;
  const calf = y('calf_r'), neck = y('neck_01'), footL = y('foot_l'), footR = y('foot_r');
  if ([calf, neck, footL, footR].some((v) => v === undefined)) return false;
  return calf - neck > DECLINE_KNEES && Math.min(footL, footR) > DECLINE_FEET;
}
/** How far the pelvis sits above the neck: on a decline bench the trunk tilts head down. */
function pelvisAboveNeck(root) {
  const y = (name) => root.getObjectByName(name)?.getWorldPosition(new THREE.Vector3()).y;
  const pelvis = y('pelvis'), neck = y('neck_01');
  return pelvis === undefined || neck === undefined ? 0 : pelvis - neck;
}
/**
 * Front, Side and Back from the body itself. Right is the line from the left hip to the right hip, up is pelvis to
 * neck, and the front of the body is up crossed with right. Front looks at the chest; for a body lying down it looks
 * along the body. Side looks at the body's right side. Back is opposite Front. Angles are yaw and pitch in degrees.
 */
function bodyViews(root, raised = false) {
  const at = (name) => { const o = root.getObjectByName(name); return o ? o.getWorldPosition(new THREE.Vector3()) : null; };
  const hipR = at('thigh_r'), hipL = at('thigh_l'), pelvis = at('pelvis'), neck = at('neck_01');
  if (!hipR || !hipL || !pelvis || !neck) return null;
  const right = hipR.clone().sub(hipL).normalize();
  const up = neck.clone().sub(pelvis).normalize();
  const front = new THREE.Vector3().crossVectors(up, right).normalize();
  const flat = (v) => new THREE.Vector3(v.x, 0, v.z);
  let f = flat(front);
  const lying = f.length() < 0.5 || (Math.abs(up.y) < 0.4 && front.y > 0.2);
  if (lying) f = front.y > 0 ? flat(up).negate() : flat(up);
  const decline = lying && front.y > 0 && raised;
  f.normalize();
  let r = flat(right);
  if (r.length() < 0.3) r = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), f);
  r.normalize();
  const yawOf = (v) => Math.round(Math.atan2(v.x, v.z) / DEG);
  return {
    lying,
    front: { yaw: yawOf(f), pitch: decline ? DECLINE_PITCH : lying ? 22 : 8 },
    side: { yaw: yawOf(r), pitch: lying ? 14 : 6 },
    back: { yaw: yawOf(f.clone().negate()), pitch: lying ? 26 : 14 },
  };
}

function under(o, name) { for (let p = o; p; p = p.parent) if (p.name === name) return true; return false; }
/** A cable line from a handle to its pulley (named <handle>_line0, _line1 ...). */
function isLine(o) { for (let p = o; p; p = p.parent) if (p.name.includes('_line')) return true; return false; }
/** A stable id for each mesh that is not the body (the player finds the same meshes with the same rule, seeThroughId). */
function meshIds(root) {
  const ids = new Map();
  root.traverse((o) => {
    if (!o.isMesh || o.isSkinnedMesh) return;
    if (o.name) { ids.set(o, o.name); return; }
    let group = o.parent;
    while (group && !group.name) group = group.parent;
    if (!group) { ids.set(o, ''); return; }
    const list = [];
    group.traverse((m) => { if (m.isMesh && !m.isSkinnedMesh && !m.name) list.push(m); });
    ids.set(o, `${group.name}.${list.indexOf(o)}`);
  });
  return ids;
}

// How far the fixed equipment may reach past the body and what it moves before the framing stops following it.
const MARGIN = 0.25;
// Equipment that travels at least this far (metres) over the clip is something the body moves, not fixed equipment:
// a kettlebell swung from the floor, a sled pushed or dragged, a sandbag thrown over the shoulder.
const TRAVELS = 0.5;
const JOINTS = ['head', 'neck_01', 'spine_02', 'spine_04', 'pelvis'];
const SIDED = ['upperarm', 'lowerarm', 'hand', 'thigh', 'calf', 'foot'];
const LIMBS = [['upperarm', 'lowerarm'], ['lowerarm', 'hand'], ['thigh', 'calf'], ['calf', 'foot']];
function bodyPoints(root) {
  const at = (name) => { const o = root.getObjectByName(name); return o ? o.getWorldPosition(new THREE.Vector3()) : null; };
  const out = JOINTS.map(at);
  for (const s of ['_l', '_r']) {
    for (const j of SIDED) out.push(at(j + s));
    for (const [a, b] of LIMBS) { const p = at(a + s), q = at(b + s); if (p && q) out.push(p.add(q).multiplyScalar(0.5)); }
  }
  const pelvis = at('pelvis'), neck = at('neck_01');
  if (pelvis && neck) out.push(pelvis.add(neck).multiplyScalar(0.5));
  return out.filter(Boolean);
}
// A part that stands between the camera and at least this share of the body points (over the whole clip) is drawn see-through in that view.
const BLOCKS = 0.12;

/** Reads a glb from its bytes (a Buffer or ArrayBuffer). */
export function parseModel(bytes) {
  const data = bytes instanceof ArrayBuffer ? bytes : bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  return new Promise((resolve, reject) => new GLTFLoader().parse(data, '', resolve, reject));
}

/**
 * The pieces of equipment under Props that travel: each direct child of Props whose middle moves at least TRAVELS
 * over the clip. A machine's lever, a cable tower's handle or a bench stay fixed equipment.
 */
function travelling(root, mixer, clip, samples) {
  const props = root.getObjectByName('Props');
  const out = new Map();
  if (!props) return out;
  const first = new Map();
  for (let i = 0; i <= samples; i++) {
    mixer.setTime((clip.duration * i) / samples);
    root.updateMatrixWorld(true);
    for (const piece of props.children) {
      const box = new THREE.Box3().setFromObject(piece);
      if (box.isEmpty()) continue;
      const middle = box.getCenter(new THREE.Vector3());
      if (!first.has(piece)) first.set(piece, middle);
      out.set(piece, Math.max(out.get(piece) ?? 0, middle.distanceTo(first.get(piece))));
    }
  }
  return out;
}

/**
 * The frame of one model. stillAt: the moment (seconds) the angles are worked out at, the hardest moment of the
 * movement, as for the top 250. chosen: per angle, a yaw and pitch a review chose by hand.
 * followTravel: also keep equipment under Props that travels (see TRAVELS) in view for the whole clip; off for the
 * top 250, whose stored frames were made without it. include: names of pieces under Props a review said to keep in
 * view whole (for example a sled that only moves a little but is the point of the exercise).
 * Returns { frame, checks }: the frame as the app stores it, and numbers the caller can sanity check.
 */
export function measureFrame(gltf, { stillAt, chosen = {}, followTravel = false, include = [] }) {
  const root = gltf.scene;
  const clip = gltf.animations[0];
  if (!clip) throw new Error('the model has no animation');
  const mixer = new THREE.AnimationMixer(root);
  mixer.clipAction(clip).play();
  const ids = meshIds(root);
  const meshes = [];
  root.traverse((o) => { if (o.isMesh) meshes.push(o); });
  if (!meshes.some((m) => m.isSkinnedMesh)) throw new Error('the model has no body (no skinned mesh)');
  const samples = 16;
  // Pieces under Props that count as moved by the body: the ones that travel, and the ones a review named.
  const moved = [];
  const followed = [];
  const props = root.getObjectByName('Props');
  if (props && (followTravel || include.length)) {
    const travel = followTravel ? travelling(root, mixer, clip, samples) : new Map();
    for (const piece of props.children) {
      if ((travel.get(piece) ?? 0) >= TRAVELS || include.includes(piece.name)) {
        moved.push(piece);
        followed.push(piece.name);
      }
    }
  }
  const unknown = include.filter((name) => !props?.children.some((piece) => piece.name === name));
  if (unknown.length) throw new Error(`no piece under Props named ${unknown.join(', ')}`);
  const isMoved = (m) => { for (let p = m; p; p = p.parent) if (moved.includes(p)) return true; return false; };
  const isFixed = (m) => isLine(m) || (under(m, 'Props') && !isMoved(m));
  const core = new THREE.Box3(), fixed = new THREE.Box3(), whole = new THREE.Box3();
  let raised = true, tilted = 0;
  for (let i = 0; i <= samples; i++) {
    mixer.setTime((clip.duration * i) / samples);
    root.updateMatrixWorld(true);
    raised &&= legsRaised(root);
    tilted = Math.max(tilted, pelvisAboveNeck(root));
    for (const m of meshes) {
      let b;
      if (m.isSkinnedMesh) { m.computeBoundingBox(); b = m.boundingBox.clone().applyMatrix4(m.matrixWorld); }
      else b = new THREE.Box3().setFromObject(m);
      whole.union(b);
      (isFixed(m) && !m.isSkinnedMesh ? fixed : core).union(b);
    }
  }
  const reach = core.clone().expandByScalar(MARGIN);
  const box = core.clone();
  if (!fixed.isEmpty()) {
    for (const m of meshes) {
      if (!isFixed(m) || m.isSkinnedMesh) continue;
      const b = new THREE.Box3();
      for (let i = 0; i <= samples; i += samples / 4) {
        mixer.setTime((clip.duration * i) / samples);
        root.updateMatrixWorld(true);
        b.union(new THREE.Box3().setFromObject(m));
      }
      const cut = b.intersect(reach);
      if (!cut.isEmpty()) box.union(cut);
    }
  }
  box.min.y = Math.max(box.min.y, whole.min.y);

  const parts = meshes.filter((m) => !m.isSkinnedMesh && !isLine(m) && !under(m, 'wall'));
  mixer.setTime(Math.min(Math.max(stillAt, 0), clip.duration));
  root.updateMatrixWorld(true);
  const views = bodyViews(root, raised && tilted > DECLINE_PELVIS);
  if (!views) throw new Error('the hip, pelvis or neck bone is missing');
  for (const [name, view] of Object.entries(chosen)) views[name] = { ...views[name], ...view };
  const cam = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 0.01, 100);
  const ray = new THREE.Raycaster();
  const seeThrough = {};
  for (const name of ['front', 'side', 'back']) {
    place(cam, box, views[name].yaw, views[name].pitch, 1);
    const counts = new Map();
    let rays = 0;
    for (let i = 0; i <= 12; i++) {
      mixer.setTime((clip.duration * i) / 12);
      root.updateMatrixWorld(true);
      for (const p of bodyPoints(root)) {
        const dir = p.clone().sub(cam.position);
        const far = dir.length() - 0.06;
        ray.set(cam.position, dir.normalize());
        ray.far = far;
        rays++;
        const hit = new Set(ray.intersectObjects(parts, false).map((h) => ids.get(h.object)));
        for (const id of hit) counts.set(id, (counts.get(id) || 0) + 1);
      }
    }
    const blocked = [...counts].filter(([, n]) => n / rays >= BLOCKS).map(([id]) => id).sort();
    if (blocked.length) seeThrough[name] = blocked;
  }
  const round = (v) => Math.round(v * 100) / 100;
  const frame = {
    min: box.min.toArray().map(round),
    max: box.max.toArray().map(round),
    clipSeconds: Math.round(clip.duration * 1000) / 1000,
    lying: views.lying,
    views: { front: views.front, side: views.side, back: views.back },
  };
  if (Object.keys(seeThrough).length) frame.seeThrough = seeThrough;
  mixer.stopAllAction();
  mixer.uncacheRoot(root);
  const size = box.getSize(new THREE.Vector3());
  return {
    frame,
    checks: {
      // The body and what it moves, before rounding: the frame box must hold all of it.
      core: { min: core.min.toArray(), max: core.max.toArray() },
      size: size.toArray().map(round),
      meshes: meshes.length,
      followed,
      bones: meshes.find((m) => m.isSkinnedMesh).skeleton.bones.length,
    },
  };
}
