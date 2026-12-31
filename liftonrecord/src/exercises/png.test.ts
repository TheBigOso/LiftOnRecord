/** Unit tests of the still pictures' pixel work (GYM-420), run by scripts/check-model-source.py. */

import assert from 'node:assert/strict';
import test from 'node:test';
import { inflateSync } from 'node:zlib';

import { cropAround, encodePng, shrink } from './png';

/** A size x size RGBA picture, bottom row first, with one white square (given from the top left). */
function picture(size: number, left: number, top: number, side: number) {
  const out = new Uint8Array(size * size * 4).fill(18);
  for (let y = top; y < top + side; y++) for (let x = left; x < left + side; x++) out.fill(255, ((size - 1 - y) * size + x) * 4, ((size - 1 - y) * size + x) * 4 + 4);
  return out;
}

test('the crop is a square around the athlete, inside the picture', () => {
  const crop = cropAround(picture(100, 50, 10, 40), 100)!;
  assert.ok(crop.left < 50 && crop.left + crop.side > 90);
  assert.ok(crop.top < 10 && crop.top >= 0 && crop.top + crop.side > 50);
  assert.ok(crop.left + crop.side <= 100);
  const corner = cropAround(picture(100, 95, 95, 5), 100)!;
  assert.equal(corner.side, 35);
  assert.equal(corner.left + corner.side, 100);
  assert.equal(corner.top + corner.side, 100);
});

test('an empty picture has no crop', () => {
  assert.equal(cropAround(picture(20, 0, 0, 0), 20), null);
});

test('the PNG holds the picture, right way up', () => {
  const size = 8;
  const file = Buffer.from(encodePng(shrink(picture(size * 2, 0, 0, 4), size * 2), size));
  assert.deepEqual([...file.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.equal(file.readUInt32BE(16), size);
  const length = file.readUInt32BE(33);
  assert.equal(file.toString('latin1', 37, 41), 'IDAT');
  const lines = inflateSync(file.subarray(41, 41 + length));
  const at = (x: number, y: number) => {
    let value = 0;
    for (let i = 0; i <= x; i++) value = (value + lines[y * (size * 3 + 1) + 1 + i * 3]) & 255;
    return value;
  };
  assert.equal(at(0, 0), 255);
  assert.equal(at(1, 1), 255);
  assert.equal(at(2, 0), 18);
  assert.equal(at(0, 7), 18);
});
