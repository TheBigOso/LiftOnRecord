/** Unit tests of the packed exercise pictures (GYM-446), run by scripts/check-model-source.py. The real packs are read from GYM_APP. */

import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { openPack, packFor, pictureIn, type Pack } from './picture-pack';

const app = process.env.GYM_APP ?? process.cwd();
const listFile = readFileSync(join(app, 'src/exercises/picture-packs.ts'), 'utf8');
const firsts = [...listFile.matchAll(/^ {2}'([a-z0-9-]*)',$/gm)].map((found) => found[1]);
const files = [...listFile.matchAll(/require\('@\/(assets\/pictures\/p\d+\.pack)'\)/g)].map((found) => found[1]);
const ids = Object.keys(JSON.parse(readFileSync(join(app, 'src/data/exercise-models.json'), 'utf8')));

test('an exercise is in the last pack that does not start after it', () => {
  const list = ['', 'c', 'f'];
  assert.deepEqual(['a', 'b', 'c', 'd', 'f', 'z'].map((id) => packFor(list, id)), [0, 0, 1, 1, 2, 2]);
  assert.equal(packFor([''], 'x'), 0);
});

test('every exercise has a whole picture of its own in its pack', () => {
  assert.equal(firsts.length, files.length);
  assert.deepEqual(files.map((file) => file.slice(16)), readdirSync(join(app, 'assets/pictures')).sort());
  const packs: Pack[] = files.map((file) => openPack(readFileSync(join(app, file)).toString('base64')));
  const seen = new Set<string>();
  for (const id of ids) {
    const uri = pictureIn(packs[packFor(firsts, id)], id);
    assert.ok(uri, `${id} has no picture`);
    const picture = Buffer.from(uri.split(',')[1], 'base64');
    assert.equal(picture.toString('latin1', 0, 4) + picture.toString('latin1', 8, 12), 'RIFFWEBP', id);
    const length = picture.readUInt32LE(4) + 8;
    assert.ok(picture.length >= length && picture.length < length + 3, `${id}: ${picture.length} bytes for a picture of ${length}`);
    seen.add(uri);
  }
  // A few exercises share a model, never many.
  assert.ok(seen.size > ids.length * 0.97, `only ${seen.size} different pictures`);
});

test('an exercise the app does not know has no picture', () => {
  const pack = openPack(readFileSync(join(app, files[0])).toString('base64'));
  assert.equal(pictureIn(pack, 'not-an-exercise'), undefined);
  assert.equal(pictureIn(pack, 'constructor'), undefined);
});
