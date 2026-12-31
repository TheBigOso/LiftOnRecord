/**
 * The picture work behind the still pictures of downloaded exercises (GYM-420), with no phone or browser code, so it is
 * unit tested (png.test.ts). Pixels are RGBA bytes as WebGL reads them: the bottom row first.
 */

import { zlibSync } from 'three/examples/jsm/libs/fflate.module.js';

/** The square around everything that differs from the background (the first pixel), with a margin, or null when empty. */
export function cropAround(pixels: Uint8Array, size: number): { left: number; top: number; side: number } | null {
  let [left, right, top, bottom] = [size, -1, size, -1];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const at = (y * size + x) * 4;
      if (Math.max(Math.abs(pixels[at] - pixels[0]), Math.abs(pixels[at + 1] - pixels[1]), Math.abs(pixels[at + 2] - pixels[2])) <= 18) continue;
      const down = size - 1 - y;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, down);
      bottom = Math.max(bottom, down);
    }
  }
  if (right < 0) return null;
  const side = Math.min(size, Math.max(size * 0.35, Math.max(right - left, bottom - top) * 1.12 + 1));
  const within = (middle: number) => Math.min(Math.max(middle - side / 2, 0), size - side);
  return { left: within((left + right + 1) / 2), top: within((top + bottom + 1) / 2), side };
}

/** Half the width and height: each pixel is the average of four. Turns the picture the right way up and drops alpha (RGB, top row first). */
export function shrink(pixels: Uint8Array, size: number): Uint8Array {
  const half = size / 2;
  const row = size * 4;
  const out = new Uint8Array(half * half * 3);
  let to = 0;
  for (let y = half - 1; y >= 0; y--) {
    for (let x = 0; x < half; x++) {
      const at = y * 2 * row + x * 8;
      for (let c = 0; c < 3; c++) out[to++] = (pixels[at + c] + pixels[at + 4 + c] + pixels[at + row + c] + pixels[at + row + 4 + c] + 2) >> 2;
    }
  }
  return out;
}

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function chunk(kind: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(data.length + 12);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = kind.charCodeAt(i);
  out.set(data, 8);
  let crc = 0xffffffff;
  for (let i = 4; i < data.length + 8; i++) crc = crcTable[(crc ^ out[i]) & 255] ^ (crc >>> 8);
  view.setUint32(data.length + 8, (crc ^ 0xffffffff) >>> 0);
  return out;
}

/** A PNG file from square RGB pixels, top row first. */
export function encodePng(rgb: Uint8Array, size: number): Uint8Array {
  const header = new Uint8Array(13);
  const view = new DataView(header.buffer);
  view.setUint32(0, size);
  view.setUint32(4, size);
  header.set([8, 2, 0, 0, 0], 8); // 8 bits, RGB
  // Each row starts with its filter: 1, the difference with the pixel to the left, which packs smaller.
  const row = size * 3;
  const lines = new Uint8Array((row + 1) * size);
  for (let y = 0; y < size; y++) {
    const to = y * (row + 1);
    lines[to] = 1;
    for (let x = 0; x < row; x++) lines[to + 1 + x] = rgb[y * row + x] - (x < 3 ? 0 : rgb[y * row + x - 3]);
  }
  const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header), chunk('IDAT', zlibSync(lines)), chunk('IEND', new Uint8Array(0))];
  const file = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) {
    file.set(part, at);
    at += part.length;
  }
  return file;
}
