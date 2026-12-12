/**
 * Puts the shared Studio clay body back into an exercise's model file (issue 928 part A, GYM-266).
 *
 * About four fifths of every model in the library is the same body: the same points, shading, skin weights and
 * triangles, byte for byte. So the body ships once inside the app (assets/models/body/) and each exercise's file in
 * Storage holds only what is its own: the movement, the equipment and the scene. Such a file is still a standard
 * binary glTF: it names the body as a second buffer by file name ("uri": "studio-clay-body-<sha12>.bin"), the way
 * glTF lets any model keep data in a file beside it.
 *
 * joinBody() turns that file and the body into one ordinary, complete model in memory, which the loader reads as it
 * always has. Nothing about playing, framing or the see-through parts changes. A file that is already whole (the
 * models bundled with the app, or any model with one buffer) is returned as it is.
 *
 * No phone or browser code here and no libraries, so the same function runs in the app, in the unit test
 * (body-join.test.ts) and in the tools that make and check the files (scripts/models/).
 */

const GLB_MAGIC = 0x46546c67; // "glTF"
const JSON_CHUNK = 0x4e4f534a; // "JSON"
const BIN_CHUNK = 0x004e4942; // "BIN"

type GltfJson = {
  buffers?: { byteLength: number; uri?: string }[];
  bufferViews?: { buffer: number; byteOffset?: number; byteLength: number; [key: string]: unknown }[];
  [key: string]: unknown;
};

export class NotAModel extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotAModel';
  }
}

/** The body an exercise file names is not one this app carries (a newer body than this version of the app knows). */
export class UnknownBody extends Error {
  uri: string;
  constructor(uri: string) {
    super(`This version of the app does not have the body this exercise needs (${uri}).`);
    this.uri = uri;
    this.name = 'UnknownBody';
  }
}

const pad4 = (n: number) => (n + 3) & ~3;

/** The JSON and binary parts of a binary glTF file. The tools write plain ASCII JSON, so no text decoder is needed. */
export function readGlb(glb: ArrayBuffer): { json: GltfJson; bin: Uint8Array } {
  const view = new DataView(glb);
  if (glb.byteLength < 20 || view.getUint32(0, true) !== GLB_MAGIC) throw new NotAModel('Not a binary glTF file.');
  const jsonLength = view.getUint32(12, true);
  if (view.getUint32(16, true) !== JSON_CHUNK || 20 + jsonLength > glb.byteLength) throw new NotAModel('The glTF file has no JSON part.');
  const bytes = new Uint8Array(glb, 20, jsonLength);
  let text = '';
  for (let at = 0; at < bytes.length; at += 8192) text += String.fromCharCode(...bytes.subarray(at, Math.min(at + 8192, bytes.length)));
  const json = JSON.parse(text) as GltfJson;
  const binAt = 20 + jsonLength;
  if (binAt + 8 > glb.byteLength) return { json, bin: new Uint8Array(0) };
  const binLength = view.getUint32(binAt, true);
  if (view.getUint32(binAt + 4, true) !== BIN_CHUNK || binAt + 8 + binLength > glb.byteLength) throw new NotAModel('The glTF file has a broken binary part.');
  return { json, bin: new Uint8Array(glb, binAt + 8, binLength) };
}

/** Writes a binary glTF file. Characters outside ASCII are written as \u escapes, so readGlb can read it anywhere. */
export function writeGlb(json: GltfJson, bin: Uint8Array): ArrayBuffer {
  const text = JSON.stringify(json).replace(/[\u007f-￿]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
  const jsonLength = pad4(text.length);
  const binLength = pad4(bin.length);
  const out = new ArrayBuffer(12 + 8 + jsonLength + (binLength ? 8 + binLength : 0));
  const view = new DataView(out);
  const bytes = new Uint8Array(out);
  view.setUint32(0, GLB_MAGIC, true);
  view.setUint32(4, 2, true);
  view.setUint32(8, out.byteLength, true);
  view.setUint32(12, jsonLength, true);
  view.setUint32(16, JSON_CHUNK, true);
  for (let i = 0; i < jsonLength; i++) bytes[20 + i] = i < text.length ? text.charCodeAt(i) : 0x20;
  if (binLength) {
    view.setUint32(20 + jsonLength, binLength, true);
    view.setUint32(24 + jsonLength, BIN_CHUNK, true);
    bytes.set(bin, 28 + jsonLength);
  }
  return out;
}

/** The body files this model needs (the names of its buffers kept outside the file), none for a whole model. */
export function bodiesNeeded(glb: ArrayBuffer): string[] {
  const { json } = readGlb(glb);
  return (json.buffers ?? []).slice(1).map((buffer) => buffer.uri ?? '');
}

/**
 * The complete model: the exercise's own file with every body it names put back in. `find` gives the bytes of a
 * body by its file name, or undefined when the app does not carry it (then UnknownBody is thrown).
 */
export function joinBody(glb: ArrayBuffer, find: (uri: string) => ArrayBuffer | Uint8Array | undefined): ArrayBuffer {
  const { json, bin } = readGlb(glb);
  const buffers = json.buffers ?? [];
  if (buffers.length <= 1) return glb;
  // Where each buffer starts in the one joined buffer: the file's own data first, then each body, 4-byte aligned.
  const starts = [0];
  const parts: Uint8Array[] = [bin];
  let total = pad4(bin.length);
  for (const buffer of buffers.slice(1)) {
    const uri = buffer.uri ?? '';
    const found = uri ? find(uri) : undefined;
    if (!found) throw new UnknownBody(uri || '(no name)');
    const bytes = found instanceof Uint8Array ? found : new Uint8Array(found);
    if (bytes.length !== buffer.byteLength) throw new UnknownBody(uri);
    starts.push(total);
    parts.push(bytes);
    total += pad4(bytes.length);
  }
  const joined = new Uint8Array(total);
  parts.forEach((part, index) => joined.set(part, starts[index]));
  const views = (json.bufferViews ?? []).map((view) => {
    if (view.buffer >= starts.length) throw new NotAModel('The glTF file names a buffer it does not have.');
    return { ...view, buffer: 0, byteOffset: (view.byteOffset ?? 0) + starts[view.buffer] };
  });
  return writeGlb({ ...json, buffers: [{ byteLength: total }], bufferViews: views }, joined);
}
