/// <reference types="node" />
/**
 * Node unit test for the model source rules (GYM-241, src/exercises/model-core.ts) with a fake store and a fake
 * network: bundled models, a saved copy used with no network, a broken download fetched once more, no connection,
 * server errors, one shared download, Save for offline and Clear; the rest of the library in the same bucket
 * (GYM-266); and putting the shared body back into an exercise's small file (body-join.ts).
 * Run with scripts/check-model-source.py, which
 * compiles src/exercises/model-core.ts and this file to plain JavaScript and runs it with `node --test`.
 */

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';

import { bodiesNeeded, joinBody, NotAModel, readGlb, UnknownBody, writeGlb } from './body-join';
import {
  BrokenDownload,
  checkFile,
  createModelSource,
  MESSAGES,
  ModelError,
  modelUrl,
  isNotFound,
  ServerAnswer,
  sizeText,
  type Library,
  type Manifest,
  type ModelEntry,
  type ModelFile,
  type ModelStore,
  type Progress,
} from './model-core';

const SERVER = 'https://abc.supabase.co';

function bytesOf(text: string): Buffer {
  return Buffer.from(text.repeat(50));
}
function entryFor(slug: string, data: Buffer): ModelEntry {
  const sha256 = createHash('sha256').update(data).digest('hex');
  return { slug, path: `${slug}/${sha256.slice(0, 12)}.glb`, bytes: data.length, sha256 };
}

const files: Record<string, Buffer> = { 'push-up': bytesOf('push'), 'pull-up': bytesOf('pull'), 'dumbbell-fly': bytesOf('fly') };
const manifest: Manifest = { version: 1, bucket: 'exercise-models', models: Object.entries(files).map(([slug, data]) => entryFor(slug, data)) };
const entry = (slug: string) => manifest.models.find((m) => m.slug === slug)!;

/**
 * A store that keeps saved files in memory and downloads through a fake network. `answers` decides what each
 * request gets: the right file, a damaged one, no connection or an HTTP status.
 */
type Answer = 'ok' | 'damaged' | 'short' | 'offline' | 404 | 500 | 503;
function fakeStore(answers: Answer[] = []) {
  const saved = new Map<string, Buffer>();
  const requests: string[] = [];
  const agains: boolean[] = [];
  let online = true;
  const store: ModelStore = {
    async saved(e) {
      const data = saved.get(e.path);
      if (!data) return null;
      if (data.length !== e.bytes) {
        saved.delete(e.path);
        return null;
      }
      return { kind: 'uri', uri: `file:///doc/exercise-models/${e.slug}.glb` };
    },
    async download(url, e, onProgress: (p: Progress) => void, _signal, again): Promise<ModelFile> {
      requests.push(url);
      agains.push(Boolean(again));
      const answer = answers.shift() ?? (online ? 'ok' : 'offline');
      if (answer === 'offline') throw new TypeError('Network request failed');
      if (typeof answer === 'number') throw new ServerAnswer(answer);
      let data = files[e.slug];
      if (answer === 'damaged') data = Buffer.from(data.toString().replace(/^./, 'X'));
      if (answer === 'short') data = data.subarray(0, data.length - 10);
      onProgress({ received: Math.floor(data.length / 2), total: e.bytes });
      onProgress({ received: data.length, total: e.bytes });
      checkFile(e, data.length, createHash('sha256').update(data).digest('hex'));
      saved.set(e.path, data);
      return { kind: 'uri', uri: `file:///doc/exercise-models/${e.slug}.glb` };
    },
    async usage(known) {
      const paths = new Set(known.map((k) => k.path));
      let count = 0;
      let bytes = 0;
      for (const [path, data] of saved) {
        bytes += data.length;
        if (paths.has(path)) count += 1;
      }
      return { count, bytes, counted: true };
    },
    async clear() {
      saved.clear();
    },
  };
  return {
    store,
    saved,
    requests,
    agains,
    goOffline: () => {
      online = false;
    },
    goOnline: () => {
      online = true;
    },
  };
}

const source = (store: ModelStore, bundled: Record<string, number> | null = null, serverUrl = SERVER) =>
  createModelSource({ manifest, bundled, serverUrl, store });

test('a bundled model is used as it is, with no request', async () => {
  const fake = fakeStore();
  const s = source(fake.store, { 'push-up': 42 });
  assert.deepEqual(await s.get('push-up'), { kind: 'module', module: 42 });
  assert.equal(fake.requests.length, 0);
  assert.equal(s.downloads, false);
  assert.equal(s.has('push-up'), true);
});

test('the first open downloads from the public bucket address with progress, then saves', async () => {
  const fake = fakeStore();
  const s = source(fake.store);
  const seen: Progress[] = [];
  const file = await s.get('pull-up', (p) => seen.push(p));
  assert.equal(file.kind, 'uri');
  assert.deepEqual(fake.requests, [`${SERVER}/storage/v1/object/public/exercise-models/${entry('pull-up').path}`]);
  assert.ok(seen.length >= 2 && seen.at(-1)!.received === entry('pull-up').bytes, 'progress reaches the full size');
  assert.equal(fake.saved.size, 1);
});

test('cache hit: a saved model opens with no network', async () => {
  const fake = fakeStore();
  const s = source(fake.store);
  await s.get('push-up');
  fake.goOffline();
  for (let i = 0; i < 10; i++) {
    const seen: Progress[] = [];
    assert.equal((await s.get('push-up', (p) => seen.push(p))).kind, 'uri');
    assert.equal(seen.length, 0, 'no download progress for a saved model');
  }
  assert.equal(fake.requests.length, 1, 'only the first open made a request');
  assert.equal(await s.isSaved('push-up'), true);
});

test('sha mismatch: a damaged file is fetched once more and the good copy is saved', async () => {
  const fake = fakeStore(['damaged', 'ok']);
  const s = source(fake.store);
  assert.equal((await s.get('dumbbell-fly')).kind, 'uri');
  assert.equal(fake.requests.length, 2);
  assert.deepEqual(fake.agains, [false, true], 'the second try skips caches on the way');
  assert.equal(fake.saved.get(entry('dumbbell-fly').path)?.length, entry('dumbbell-fly').bytes);
});

test('size mismatch also retries; broken twice is an error and nothing is saved', async () => {
  const fake = fakeStore(['short', 'damaged']);
  const s = source(fake.store);
  await assert.rejects(s.get('dumbbell-fly'), (e: unknown) => e instanceof ModelError && e.kind === 'broken' && e.message === MESSAGES.broken);
  assert.equal(fake.requests.length, 2);
  assert.equal(fake.saved.size, 0, 'never half a file');
});

test('offline message: not saved and no connection says so clearly; Try again works once back online', async () => {
  const fake = fakeStore();
  fake.goOffline();
  const s = source(fake.store);
  await assert.rejects(s.get('pull-up'), (e: unknown) => e instanceof ModelError && e.kind === 'offline' && /No connection/.test(e.message) && /Try again/.test(e.message));
  fake.goOnline();
  assert.equal((await s.get('pull-up')).kind, 'uri');
});

test('a server error is not called offline', async () => {
  for (const status of [500, 503] as const) {
    const s = source(fakeStore([status]).store);
    await assert.rejects(s.get('pull-up'), (e: unknown) => e instanceof ModelError && e.kind === 'server' && e.message === MESSAGES.server);
  }
});

test('a missing model (404) is "not ready yet", not a server error; once uploaded, Try again plays it', async () => {
  const fake = fakeStore([404]);
  const s = source(fake.store);
  await assert.rejects(s.get('pull-up'), (e: unknown) => e instanceof ModelError && e.kind === 'not-ready' && e.message === MESSAGES.notReady);
  assert.equal(fake.saved.size, 0);
  assert.equal((await s.get('pull-up')).kind, 'uri');
});

test("not found: 404, and Storage's 400 that says not_found; other 400s stay server errors", () => {
  assert.equal(isNotFound(404), true);
  assert.equal(isNotFound(400, '{"statusCode":"404","error":"not_found","message":"Object not found"}'), true);
  assert.equal(isNotFound(400, 'Object not found'), true);
  assert.equal(isNotFound(400, '{"statusCode":"400","error":"InvalidRequest","message":"bad"}'), false);
  assert.equal(isNotFound(500, 'not_found'), false);
  assert.equal(new ServerAnswer(400, '{"error":"not_found"}').notFound, true);
  assert.equal(new ServerAnswer(503).notFound, false);
});

test('a saved file of the wrong size is thrown away and downloaded again', async () => {
  const fake = fakeStore();
  const s = source(fake.store);
  await s.get('push-up');
  fake.saved.set(entry('push-up').path, Buffer.from('half'));
  await s.get('push-up');
  assert.equal(fake.requests.length, 2);
  assert.equal(fake.saved.get(entry('push-up').path)?.length, entry('push-up').bytes);
});

test('no server address, or an exercise with no model, gives a clear error', async () => {
  await assert.rejects(source(fakeStore().store, null, '').get('push-up'), (e: unknown) => e instanceof ModelError && e.kind === 'not-set-up');
  await assert.rejects(source(fakeStore().store).get('barbell-curl'), (e: unknown) => e instanceof ModelError && e.kind === 'missing');
  assert.equal(source(fakeStore().store, null, '').has('push-up'), false);
  assert.equal(source(fakeStore().store).has('barbell-curl'), false);
});

test('two opens of the same model at once share one download', async () => {
  const fake = fakeStore();
  const s = source(fake.store);
  const [a, b] = await Promise.all([s.get('pull-up'), s.get('pull-up')]);
  assert.deepEqual(a, b);
  assert.equal(fake.requests.length, 1);
});

test('Save for offline saves the ones not saved yet, skips bundled and unknown ones, and stops at no connection', async () => {
  const fake = fakeStore();
  const s = source(fake.store, { 'push-up': 1 });
  const steps: number[] = [];
  const first = await s.saveAll(['push-up', 'pull-up', 'dumbbell-fly', 'no-such-exercise'], (step) => steps.push(step.done));
  assert.deepEqual(first, { saved: 2, total: 2 });
  assert.equal(steps.at(-1), 2);
  assert.deepEqual(await s.notSaved(['push-up', 'pull-up', 'dumbbell-fly']), []);

  const offline = fakeStore();
  const t = source(offline.store);
  await t.get('push-up');
  offline.goOffline();
  const result = await t.saveAll(['push-up', 'pull-up', 'dumbbell-fly'], () => {});
  assert.equal(result.saved, 1);
  assert.equal(result.error?.kind, 'offline');
  assert.deepEqual(await t.notSaved(['push-up', 'pull-up', 'dumbbell-fly']), ['pull-up', 'dumbbell-fly']);
});

test('usage counts saved models and Clear empties it, so the next open downloads again', async () => {
  const fake = fakeStore();
  const s = source(fake.store);
  await s.get('push-up');
  await s.get('pull-up');
  const used = await s.usage();
  assert.equal(used.count, 2);
  assert.equal(used.bytes, entry('push-up').bytes + entry('pull-up').bytes);
  await s.clear();
  assert.deepEqual(await s.usage(), { count: 0, bytes: 0, counted: true });
  await s.get('push-up');
  assert.equal(fake.requests.length, 3);
});

test('helpers: the public address, file checks and sizes', () => {
  assert.equal(modelUrl('https://abc.supabase.co/', 'exercise-models', 'push-up/abc.glb'), 'https://abc.supabase.co/storage/v1/object/public/exercise-models/push-up/abc.glb');
  assert.equal(modelUrl('http://localhost:8721', 'b', 'a b/c.glb'), 'http://localhost:8721/storage/v1/object/public/b/a%20b/c.glb');
  const e = entry('push-up');
  assert.doesNotThrow(() => checkFile(e, e.bytes, e.sha256.toUpperCase()));
  assert.doesNotThrow(() => checkFile(e, e.bytes, null));
  assert.throws(() => checkFile(e, e.bytes - 1, e.sha256), BrokenDownload);
  assert.throws(() => checkFile(e, e.bytes, '0'.repeat(64)), BrokenDownload);
  assert.equal(sizeText(0), '0 MB');
  assert.equal(sizeText(1435832), '1.4 MB');
  assert.equal(sizeText(72.5 * 1024 * 1024), '73 MB');
});

test('the real manifest: 250 models, unique slugs and paths with their sha, every file under 5 MB', async () => {
  const { readFileSync } = await import('node:fs');
  const { join } = await import('node:path');
  const real = JSON.parse(readFileSync(join(process.env.GYM_APP ?? process.cwd(), 'src/data/model-manifest.json'), 'utf8')) as Manifest;
  assert.equal(real.models.length, 250);
  assert.ok(Number.isInteger(real.version) && real.version >= 1);
  assert.equal(real.bucket, 'exercise-models');
  assert.equal(new Set(real.models.map((m) => m.slug)).size, 250);
  for (const m of real.models) {
    assert.match(m.sha256, /^[0-9a-f]{64}$/);
    assert.equal(m.path, `${m.slug}/${m.sha256.slice(0, 12)}.glb`);
    assert.ok(m.bytes > 0 && m.bytes <= 5 * 1024 * 1024, `${m.slug} size`);
  }
});

// The whole library (GYM-266): every exercise outside the manifest is in the same bucket, listed in library-models.ts.

const libraryFiles: Record<string, Buffer> = { 'razor-curl': bytesOf('razor'), 'jack-step': bytesOf('jack') };
Object.assign(files, libraryFiles);
const fakeLibrary: Library = {
  entry: (slug) => (Object.hasOwn(libraryFiles, slug) ? entryFor(slug, libraryFiles[slug]) : undefined),
  all: () => Object.entries(libraryFiles).map(([slug, data]) => entryFor(slug, data)),
};
const withLibrary = (store: ModelStore, bundled: Record<string, number> | null = null, serverUrl = SERVER) =>
  createModelSource({ manifest, bundled, serverUrl, store, library: fakeLibrary });

test('library: an exercise outside the top 250 downloads from the same bucket, is saved, then opens with no network', async () => {
  const fake = fakeStore();
  const s = withLibrary(fake.store);
  assert.equal(s.has('razor-curl'), true);
  assert.equal(await s.isSaved('razor-curl'), false);
  const seen: Progress[] = [];
  assert.equal((await s.get('razor-curl', (p) => seen.push(p))).kind, 'uri');
  assert.deepEqual(fake.requests, [`${SERVER}/storage/v1/object/public/exercise-models/${fakeLibrary.entry('razor-curl')!.path}`]);
  assert.equal(seen.at(-1)!.received, libraryFiles['razor-curl'].length);
  fake.goOffline();
  assert.equal((await s.get('razor-curl')).kind, 'uri');
  assert.equal(fake.requests.length, 1, 'the saved copy needs no request');
  assert.equal(await s.isSaved('razor-curl'), true);
});

test('library: the same checks as the top 250: a damaged file is fetched once more, and each failure says what happened', async () => {
  const kind = (wanted: string) => (e: unknown) => e instanceof ModelError && e.kind === wanted;
  const damaged = fakeStore(['damaged']);
  assert.equal((await withLibrary(damaged.store).get('jack-step')).kind, 'uri');
  assert.deepEqual(damaged.agains, [false, true]);
  await assert.rejects(withLibrary(fakeStore(['damaged', 'short']).store).get('jack-step'), kind('broken'));
  // The bucket has no such file yet (not uploaded): "not ready yet", never "offline" or a server error.
  await assert.rejects(withLibrary(fakeStore([404]).store).get('jack-step'), kind('not-ready'));
  await assert.rejects(withLibrary(fakeStore([500]).store).get('jack-step'), kind('server'));
  const offline = fakeStore();
  offline.goOffline();
  await assert.rejects(withLibrary(offline.store).get('jack-step'), kind('offline'));
  assert.equal(offline.saved.size, 0);
  offline.goOnline();
  assert.equal((await withLibrary(offline.store).get('jack-step')).kind, 'uri');
});

test('library: the manifest wins for the top 250, a build with no server address downloads nothing, and unknown ids have no model', async () => {
  const fake = fakeStore();
  const s = withLibrary(fake.store);
  await s.get('push-up');
  assert.deepEqual(fake.requests, [`${SERVER}/storage/v1/object/public/exercise-models/${entry('push-up').path}`]);
  const none = withLibrary(fakeStore().store, { 'push-up': 1 }, '');
  assert.equal(none.has('razor-curl'), false);
  assert.equal(none.has('push-up'), true);
  assert.equal(none.downloads, false);
  await assert.rejects(none.get('razor-curl'), (e: unknown) => e instanceof ModelError && e.kind === 'not-set-up');
  await assert.rejects(s.get('not-an-exercise'), (e: unknown) => e instanceof ModelError && e.kind === 'missing');
  assert.equal(s.has('not-an-exercise'), false);
  // Without the library list nothing changes for the manifest.
  assert.equal(source(fakeStore().store).has('razor-curl'), false);
});

test('library: Save for offline and the saved count cover library models, and Clear removes them', async () => {
  const fake = fakeStore();
  const s = withLibrary(fake.store);
  assert.deepEqual(await s.notSaved(['razor-curl', 'jack-step', 'push-up', 'not-an-exercise']), ['razor-curl', 'jack-step', 'push-up']);
  assert.deepEqual(await s.saveAll(['razor-curl', 'jack-step'], () => {}), { saved: 2, total: 2 });
  assert.deepEqual(await s.usage(), { count: 2, bytes: libraryFiles['razor-curl'].length + libraryFiles['jack-step'].length, counted: true });
  await s.clear();
  assert.deepEqual(await s.notSaved(['razor-curl']), ['razor-curl']);
});

// The shared body (issue 928 part A): an exercise's small file names the body as a second buffer; joinBody puts it back.

const bodyBin = Uint8Array.from({ length: 22 }, (_, i) => 200 + i); // not a multiple of 4, as a real file may be
const ownBin = Uint8Array.from({ length: 10 }, (_, i) => i + 1);
const smallFile = () =>
  writeGlb(
    {
      asset: { version: '2.0' },
      buffers: [{ byteLength: 10 }, { byteLength: 22, uri: 'studio-clay-body-abc.bin' }],
      bufferViews: [
        { buffer: 0, byteOffset: 4, byteLength: 6 },
        { buffer: 1, byteLength: 8 },
        { buffer: 1, byteOffset: 8, byteLength: 14, target: 34962 },
      ],
      nodes: [{ name: 'Armature é' }],
    },
    ownBin
  );
const slice = (bin: Uint8Array, view: { byteOffset?: number; byteLength: number }) => Array.from(bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength));

test('body: a small file and the body join into one whole model with the same data in every view', () => {
  const small = smallFile();
  assert.deepEqual(bodiesNeeded(small), ['studio-clay-body-abc.bin']);
  for (const body of [bodyBin, bodyBin.buffer.slice(0)]) {
    const whole = joinBody(small, (uri) => (uri === 'studio-clay-body-abc.bin' ? body : undefined));
    const { json, bin } = readGlb(whole);
    assert.deepEqual(json.buffers, [{ byteLength: bin.length }], 'one buffer, inside the file');
    assert.equal(bin.length % 4, 0);
    assert.deepEqual(bodiesNeeded(whole), []);
    const views = json.bufferViews!;
    assert.ok(views.every((view) => view.buffer === 0));
    assert.deepEqual(slice(bin, views[0]), [5, 6, 7, 8, 9, 10]);
    assert.deepEqual(slice(bin, views[1]), Array.from(bodyBin.subarray(0, 8)));
    assert.deepEqual(slice(bin, views[2]), Array.from(bodyBin.subarray(8, 22)));
    assert.equal((views[2] as { target?: number }).target, 34962, 'everything else in a view is kept');
    assert.deepEqual(json.nodes, [{ name: 'Armature é' }], 'names survive, also outside ASCII');
    assert.equal(new DataView(whole).getUint32(8, true), whole.byteLength, 'the file says its own length');
    // Joining again changes nothing: the result is an ordinary whole model.
    assert.equal(joinBody(whole, () => undefined), whole);
  }
});

test('body: a whole model is left alone, an unknown or wrong body is refused, and a file that is not a model says so', () => {
  const whole = writeGlb({ asset: { version: '2.0' }, buffers: [{ byteLength: 10 }], bufferViews: [{ buffer: 0, byteLength: 10 }] }, ownBin);
  assert.equal(joinBody(whole, () => assert.fail('a whole model asks for no body')), whole);
  assert.deepEqual(bodiesNeeded(whole), []);
  assert.throws(() => joinBody(smallFile(), () => undefined), (e: unknown) => e instanceof UnknownBody && e.uri === 'studio-clay-body-abc.bin' && e.message.includes('does not have the body'));
  assert.throws(() => joinBody(smallFile(), () => bodyBin.subarray(0, 20)), UnknownBody, 'a body of the wrong length is not used');
  assert.throws(() => readGlb(new TextEncoder().encode('<html>not a model</html>').buffer as ArrayBuffer), NotAModel);
  assert.throws(() => readGlb(new ArrayBuffer(4)), NotAModel);
  const noBin = writeGlb({ asset: { version: '2.0' } }, new Uint8Array(0));
  assert.equal(readGlb(noBin).bin.length, 0);
});

test('the real lists: all 2,871 exercises in the library list, the top 250 the same in the manifest, small files, a frame for every one outside the top 250', async () => {
  const { existsSync, readFileSync, statSync } = await import('node:fs');
  const { join } = await import('node:path');
  const app = process.env.GYM_APP ?? process.cwd();
  const read = (file: string) => JSON.parse(readFileSync(join(app, file), 'utf8'));
  type Row = [number, string, number[]?, number?, number?, number[]?, Record<string, string[]>?];
  const data = read('src/data/library-models.json') as { commit: string; body: string; count: number; totalBytes: number; models: Record<string, Row> };
  const ids = (read('src/data/exercise-index.json') as [string, string, string[]][]).map((row) => row[0]);
  const top = new Map((read('src/data/model-manifest.json') as Manifest).models.map((m) => [m.slug, m]));
  const reviewed = { ...read('src/data/top50-frames.json'), ...read('src/data/top250-frames.json') } as Record<string, unknown>;
  assert.match(data.commit, /^[0-9a-f]{40}$/, 'made from one commit, never a branch');
  assert.equal(ids.length, 2871);
  assert.deepEqual(Object.keys(data.models).sort(), [...ids].sort(), 'one line per exercise in the app, no more and no fewer');
  assert.equal(data.count, ids.length);
  // The body the files name ships with the app, under the name that holds its sha256.
  const bodyFile = join(app, 'assets/models/body', data.body);
  assert.ok(existsSync(bodyFile), `${data.body} is in assets/models/body`);
  assert.equal(createHash('sha256').update(readFileSync(bodyFile)).digest('hex').slice(0, 12), /^studio-clay-body-([0-9a-f]{12})\.bin$/.exec(data.body)?.[1]);
  assert.ok(readFileSync(join(app, 'src/exercises/body-files.ts'), 'utf8').includes(`'${data.body}'`), 'body-files.ts names the body');
  assert.ok(statSync(bodyFile).size < 2 * 1024 * 1024, 'the body adds little to the install');
  let total = 0;
  let framed = 0;
  for (const [slug, row] of Object.entries(data.models)) {
    const [bytes, sha256, box, clip, lying, views, see] = row;
    total += bytes;
    assert.match(sha256, /^[0-9a-f]{64}$/, slug);
    assert.ok(Number.isInteger(bytes) && bytes > 10_000 && bytes <= 600_000, `${slug} is a small file (${bytes} bytes)`);
    const inManifest = top.get(slug);
    if (inManifest) assert.deepEqual([bytes, sha256, `${slug}/${sha256.slice(0, 12)}.glb`], [inManifest.bytes, inManifest.sha256, inManifest.path], `${slug} is the same file in the manifest`);
    if (reviewed[slug]) {
      assert.ok(inManifest, `${slug} is one of the top 250`);
      assert.equal(row.length, 2, `${slug} keeps its reviewed frame`);
      continue;
    }
    framed += 1;
    assert.ok(box && box.length === 6 && box.every(Number.isFinite), `${slug} box`);
    assert.ok(box![3] > box![0] && box![4] > box![1] && box![5] > box![2], `${slug} box has a size`);
    assert.ok(typeof clip === 'number' && clip >= 0.5 && clip <= 120, `${slug} clip length ${clip}`);
    assert.ok(lying === 0 || lying === 1, `${slug} lying`);
    assert.ok(views && views.length === 6 && views.every((v) => Number.isInteger(v) && v >= -180 && v <= 180), `${slug} angles`);
    if (see) for (const [angle, parts] of Object.entries(see)) assert.ok(['front', 'side', 'back'].includes(angle) && parts.length > 0 && parts.every((part) => typeof part === 'string'), `${slug} see-through`);
  }
  assert.equal(total, data.totalBytes);
  assert.equal(top.size, 250);
  assert.equal(framed, 2621);
  // The whole library fits the Storage of Supabase's free plan (1 GB) with room to spare.
  assert.ok(total < 500 * 1024 * 1024, `all the small files together are ${Math.round(total / 1e6)} MB`);
});
