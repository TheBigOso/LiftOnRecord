// Makes an exercise's small model file for Storage (issue 928 part A, GYM-266): everything that is the exercise's
// own (the movement, the equipment, the scene) and none of the Studio clay body, which is the same in every model
// and ships once inside the app (assets/models/body/). src/exercises/body-join.ts puts the two back together.
//
// Nothing is thrown away and nothing is rounded:
// - Body data (points, shading, colours, skin weights, triangles, bind pose) is found by comparing bytes with the
//   body file, so only data that is exactly the body is left out. A model with any other body keeps it.
// - Data stored more than once in a file is stored once (the 60 or so tracks of a movement each had their own
//   copy of the same time line).
// - A track that holds still keeps its first and last key only; a moving track loses only the keys in the middle
//   of a stretch where nothing changes. Every pose at every moment is the same as before.
// The result is still a standard binary glTF: the body is named as a second buffer by its file name.
//
// No libraries: plain Node, so the same bytes come out on any machine (the manifest holds their sha256).
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { readGlb, writeGlb } from '../../src/exercises/body-join.ts';

const COMPONENTS = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16 };
const BYTES = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const pad4 = (n) => (n + 3) & ~3;
const asArrayBuffer = (bytes) => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);

/** One accessor's data as tightly packed bytes (a copy), whatever the layout in the file. */
function accessorBytes(json, bin, index) {
  const accessor = json.accessors[index];
  if (accessor.sparse || accessor.bufferView === undefined) throw new Error('sparse or empty accessor');
  const view = json.bufferViews[accessor.bufferView];
  if (view.buffer !== 0) throw new Error('the model already keeps data outside the file');
  const size = COMPONENTS[accessor.type] * BYTES[accessor.componentType];
  const stride = view.byteStride || size;
  const start = (view.byteOffset || 0) + (accessor.byteOffset || 0);
  const out = Buffer.alloc(accessor.count * size);
  for (let i = 0; i < accessor.count; i++) out.set(bin.subarray(start + i * stride, start + i * stride + size), i * size);
  return out;
}

/** The body's mesh in a model: the one skinned primitive, and its skin. */
function bodyParts(json) {
  const prims = json.meshes.flatMap((mesh) => mesh.primitives).filter((prim) => prim.attributes.JOINTS_0 !== undefined);
  if (prims.length !== 1 || (json.skins ?? []).length !== 1) throw new Error('expected one skinned body and one skin');
  const [prim] = prims;
  return [prim.indices, prim.attributes.POSITION, prim.attributes.NORMAL, prim.attributes.COLOR_0, prim.attributes.JOINTS_0, prim.attributes.WEIGHTS_0, json.skins[0].inverseBindMatrices];
}

/**
 * The body file, made from any model that has the body: the triangles, points, shading, colours, skin joints, skin
 * weights and bind pose, one after another. Its name holds the first 12 characters of its sha256.
 */
export function makeBody(raw) {
  const { json, bin } = readGlb(asArrayBuffer(raw));
  const pieces = bodyParts(json).map((index) => {
    if (index === undefined) throw new Error('the body is missing a part');
    return accessorBytes(json, bin, index);
  });
  const bytes = Buffer.alloc(pieces.reduce((n, piece) => n + pad4(piece.length), 0));
  let at = 0;
  for (const piece of pieces) { bytes.set(piece, at); at += pad4(piece.length); }
  return bodyFrom(bytes, pieces.map((piece) => piece.length));
}

/** A body from its file's bytes and the length of each of its parts (kept beside it in body.json). */
export function bodyFrom(bytes, lengths) {
  const pieces = new Map();
  let at = 0;
  for (const length of lengths) { pieces.set(sha(bytes.subarray(at, at + length)), { offset: at, length }); at += pad4(length); }
  if (at !== bytes.length) throw new Error('the body file does not match its list of parts');
  return { uri: `studio-clay-body-${sha(bytes).slice(0, 12)}.bin`, bytes, lengths, pieces };
}

/** A track with the keys dropped that sit inside a stretch where nothing changes. Exact: no pose changes. */
function thinTrack(times, values, width) {
  const count = times.length / 4;
  if (count < 3) return null;
  const same = (a, b) => values.compare(values, a * width, a * width + width, b * width, b * width + width) === 0;
  const keep = [0];
  for (let k = 1; k < count - 1; k++) if (!(same(k - 1, k) && same(k, k + 1))) keep.push(k);
  keep.push(count - 1);
  if (keep.length === count) return null;
  const t = Buffer.alloc(keep.length * 4), v = Buffer.alloc(keep.length * width);
  keep.forEach((k, i) => { times.copy(t, i * 4, k * 4, k * 4 + 4); values.copy(v, i * width, k * width, k * width + width); });
  return { times: t, values: v, count: keep.length };
}

/**
 * The exercise's own file. `raw` is the whole model as the library exports it; `body` comes from makeBody or
 * bodyFrom. Returns the bytes and what was done; a model this cannot handle is returned whole, untouched.
 */
export function splitModel(raw, body) {
  try {
    const { json, bin } = readGlb(asArrayBuffer(raw));
    if (json.extensionsUsed?.length || json.images?.length || json.textures?.length || (json.buffers ?? []).length !== 1) throw new Error('uses a part of glTF this tool does not rewrite');
    const accessors = [];
    const index = new Map();
    const own = [];
    let ownLength = 0;
    let shared = 0;
    /** Adds data (or finds the same data already added) and returns its new accessor number. */
    const add = (old, bytes, count, target) => {
      const key = `${old.type}|${old.componentType}|${old.normalized ? 1 : 0}|${count}|${target ?? ''}|${sha(bytes)}`;
      if (index.has(key)) return index.get(key);
      const piece = body.pieces.get(sha(bytes));
      const view = piece && piece.length === bytes.length ? { buffer: 1, byteOffset: piece.offset, byteLength: bytes.length } : { buffer: 0, byteOffset: ownLength, byteLength: bytes.length };
      if (view.buffer === 1) shared += bytes.length;
      else { own.push(bytes); ownLength += pad4(bytes.length); }
      if (target) view.target = target;
      const accessor = { bufferView: accessors.length, componentType: old.componentType, count, type: old.type };
      if (old.normalized) accessor.normalized = true;
      if (old.min) accessor.min = old.min;
      if (old.max) accessor.max = old.max;
      accessors.push({ accessor, view });
      index.set(key, accessors.length - 1);
      return accessors.length - 1;
    };
    const move = (i, target) => add(json.accessors[i], accessorBytes(json, bin, i), json.accessors[i].count, target);

    const meshes = json.meshes.map((mesh) => ({
      ...mesh,
      primitives: mesh.primitives.map((prim) => {
        if (prim.targets || prim.extensions) throw new Error('morph targets or extensions on a mesh');
        const out = { ...prim, attributes: Object.fromEntries(Object.entries(prim.attributes).map(([name, i]) => [name, move(i, 34962)])) };
        if (prim.indices !== undefined) out.indices = move(prim.indices, 34963);
        return out;
      }),
    }));
    const skins = (json.skins ?? []).map((skin) => (skin.inverseBindMatrices === undefined ? skin : { ...skin, inverseBindMatrices: move(skin.inverseBindMatrices) }));
    let keysBefore = 0, keysAfter = 0;
    const animations = (json.animations ?? []).map((animation) => ({
      ...animation,
      samplers: animation.samplers.map((sampler) => {
        const input = json.accessors[sampler.input], output = json.accessors[sampler.output];
        const times = accessorBytes(json, bin, sampler.input), values = accessorBytes(json, bin, sampler.output);
        keysBefore += input.count;
        const plain = (sampler.interpolation ?? 'LINEAR') !== 'CUBICSPLINE' && input.componentType === 5126 && output.count === input.count;
        const thin = plain ? thinTrack(times, values, values.length / input.count) : null;
        keysAfter += thin ? thin.count : input.count;
        // The first and last key always stay, so the time line's smallest and largest value stay as they were.
        return thin
          ? { ...sampler, input: add(input, thin.times, thin.count), output: add(output, thin.values, thin.count) }
          : { ...sampler, input: add(input, times, input.count), output: add(output, values, output.count) };
      }),
    }));

    const data = Buffer.alloc(ownLength);
    let at = 0;
    for (const piece of own) { data.set(piece, at); at += pad4(piece.length); }
    const out = {
      ...json,
      buffers: shared ? [{ byteLength: ownLength }, { byteLength: body.bytes.length, uri: body.uri }] : [{ byteLength: ownLength }],
      bufferViews: accessors.map((entry) => entry.view),
      accessors: accessors.map((entry) => entry.accessor),
      meshes,
      ...(json.skins ? { skins } : {}),
      ...(json.animations ? { animations } : {}),
    };
    const bytes = Buffer.from(writeGlb(out, data));
    return { bytes, whole: false, sharedBytes: shared, keysBefore, keysAfter, note: shared ? '' : 'no shared body found: the file keeps its own' };
  } catch (error) {
    return { bytes: Buffer.from(raw), whole: true, sharedBytes: 0, keysBefore: 0, keysAfter: 0, note: `kept whole: ${error.message}` };
  }
}
