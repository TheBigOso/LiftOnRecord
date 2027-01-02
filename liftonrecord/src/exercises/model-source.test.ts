/// <reference types="node" />
/**
 * Node unit test for the model source rules (GYM-241, src/exercises/model-core.ts) with a fake store and a fake
 * network: a saved copy used with no network, a broken download fetched once more, no connection,
 * server errors, one shared download, Save for offline and Clear. Run with scripts/check-model-source.py, which
 * compiles src/exercises/model-core.ts and this file to plain JavaScript and runs it with `node --test`.
 */

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';

import {
  BrokenDownload,
  checkFile,
  createModelSource,
  MESSAGES,
  ModelError,
  NoRoom,
  modelUrl,
  ServerAnswer,
  sizeText,
  type ExerciseFiles,
  type ModelEntry,
  type ModelFile,
  type ModelStore,
  type Progress,
} from './model-core';

const ADDRESS = 'https://example.com/new-models';

function bytesOf(text: string): Buffer {
  return Buffer.from(text.repeat(50));
}
function entryFor(slug: string, path: string, data: Buffer): ModelEntry {
  return { slug, path, bytes: data.length, sha256: createHash('sha256').update(data).digest('hex').slice(0, 12) };
}

const files: Record<string, Buffer> = {};
for (const slug of ['push-up', 'pull-up', 'dumbbell-fly']) {
  files[slug] = bytesOf(slug);
  files[`${slug}.mask`] = bytesOf(`red ${slug}`);
}
const find = (slug: string): ExerciseFiles | undefined =>
  slug in files && !slug.endsWith('.mask')
    ? { model: entryFor(slug, `models/${slug}.glb`, files[slug]), mask: entryFor(`${slug}.mask`, `models/${slug}.mask`, files[`${slug}.mask`]) }
    : undefined;
const entry = (slug: string) => find(slug)!.model;
const size = (slug: string) => find(slug)!.model.bytes + find(slug)!.mask.bytes;

/**
 * A store that keeps saved files in memory and downloads through a fake network. `answers` decides what each
 * request gets: the right file, a damaged one, no connection or an HTTP status.
 */
type Answer = 'ok' | 'stuck' | 'damaged' | 'short' | 'offline' | 'full' | 404 | 500;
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
      // A dead connection: nothing arrives and it does not even hear that it should stop.
      if (answer === 'stuck') return new Promise<ModelFile>(() => {});
      if (answer === 'offline') throw new TypeError('Network request failed');
      if (answer === 'full') throw new NoRoom();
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
    async read() {
      return new ArrayBuffer(0);
    },
    async usage(findModel) {
      const paths = new Set(Object.keys(files).map((slug) => findModel(slug)?.path));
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

const source = (store: ModelStore) => createModelSource({ find, address: ADDRESS, store });

test('the first open downloads both files with one progress, then saves', async () => {
  const fake = fakeStore();
  const s = source(fake.store);
  const seen: Progress[] = [];
  const file = await s.get('pull-up', (p) => seen.push(p));
  assert.equal(file.model.kind, 'uri');
  assert.equal(file.mask.kind, 'uri');
  assert.deepEqual(fake.requests, [`${ADDRESS}/models/pull-up.glb`, `${ADDRESS}/models/pull-up.mask`]);
  assert.ok(seen.every((p, i) => p.total === size('pull-up') && (i === 0 || p.received >= seen[i - 1].received)), 'one progress that only grows');
  assert.equal(seen.at(-1)!.received, size('pull-up'), 'progress reaches the full size');
  assert.equal(fake.saved.size, 2);
});

test('cache hit: a saved model opens with no network', async () => {
  const fake = fakeStore();
  const s = source(fake.store);
  await s.get('push-up');
  fake.goOffline();
  for (let i = 0; i < 10; i++) {
    const seen: Progress[] = [];
    assert.equal((await s.get('push-up', (p) => seen.push(p))).model.kind, 'uri');
    assert.equal(seen.length, 0, 'no download progress for a saved model');
  }
  assert.equal(fake.requests.length, 2, 'only the first open made requests');
  assert.equal(await s.isSaved('push-up'), true);
});

test('sha mismatch: a damaged file is fetched once more and the good copy is saved', async () => {
  const fake = fakeStore(['damaged', 'ok']);
  const s = source(fake.store);
  assert.equal((await s.get('dumbbell-fly')).model.kind, 'uri');
  assert.equal(fake.requests.length, 3);
  assert.deepEqual(fake.agains, [false, true, false], 'the second try skips caches on the way');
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
  assert.equal((await s.get('pull-up')).model.kind, 'uri');
});

test('a connection lost between the two files: Try again only fetches the missing one', async () => {
  const fake = fakeStore(['ok', 'offline']);
  const s = source(fake.store);
  await assert.rejects(s.get('pull-up'), (e: unknown) => e instanceof ModelError && e.kind === 'offline');
  assert.equal(await s.isSaved('pull-up'), false);
  await s.get('pull-up');
  assert.deepEqual(fake.requests.slice(2), [`${ADDRESS}/models/pull-up.mask`]);
});

test('a server error is not called offline', async () => {
  for (const status of [404, 500] as const) {
    const s = source(fakeStore([status]).store);
    await assert.rejects(s.get('pull-up'), (e: unknown) => e instanceof ModelError && e.kind === 'server');
  }
});

test('a saved file of the wrong size is thrown away and downloaded again', async () => {
  const fake = fakeStore();
  const s = source(fake.store);
  await s.get('push-up');
  fake.saved.set(entry('push-up').path, Buffer.from('half'));
  await s.get('push-up');
  assert.equal(fake.requests.length, 3);
  assert.equal(fake.saved.get(entry('push-up').path)?.length, entry('push-up').bytes);
});

test('an exercise with no model gives a clear error', async () => {
  await assert.rejects(source(fakeStore().store).get('barbell-curl'), (e: unknown) => e instanceof ModelError && e.kind === 'missing');
  assert.equal(source(fakeStore().store).has('barbell-curl'), false);
});

test('two opens of the same model at once share one download', async () => {
  const fake = fakeStore();
  const s = source(fake.store);
  const [a, b] = await Promise.all([s.get('pull-up'), s.get('pull-up')]);
  assert.deepEqual(a, b);
  assert.equal(fake.requests.length, 2);
});

test('Save for offline saves the ones not saved yet, skips unknown ones, and stops at no connection', async () => {
  const fake = fakeStore();
  const s = source(fake.store);
  await s.get('push-up');
  const steps: number[] = [];
  const first = await s.saveAll(['push-up', 'pull-up', 'dumbbell-fly', 'no-such-exercise'], (step) => steps.push(step.done));
  assert.deepEqual(first, { saved: 3, total: 3 });
  assert.equal(steps.at(-1), 3);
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
  assert.equal(used.bytes, size('push-up') + size('pull-up'));
  await s.clear();
  assert.deepEqual(await s.usage(), { count: 0, bytes: 0, counted: true });
  await s.get('push-up');
  assert.equal(fake.requests.length, 6);
});

test('helpers: the public address, file checks and sizes', () => {
  assert.equal(modelUrl('https://example.com/new-models/', 'models/push-up.glb'), 'https://example.com/new-models/models/push-up.glb');
  assert.equal(modelUrl('http://localhost:8721', 'a b/c.glb'), 'http://localhost:8721/a%20b/c.glb');
  const e = entry('push-up');
  const whole = createHash('sha256').update(files['push-up']).digest('hex');
  assert.doesNotThrow(() => checkFile(e, e.bytes, whole.toUpperCase()), 'the list keeps only the first letters of the code');
  assert.doesNotThrow(() => checkFile({ ...e, sha256: whole }, e.bytes, whole));
  assert.doesNotThrow(() => checkFile(e, e.bytes, null));
  assert.throws(() => checkFile(e, e.bytes - 1, e.sha256), BrokenDownload);
  assert.throws(() => checkFile(e, e.bytes, '0'.repeat(64)), BrokenDownload);
  assert.equal(sizeText(0), '0 MB');
  assert.equal(sizeText(1435832), '1.4 MB');
  assert.equal(sizeText(72.5 * 1024 * 1024), '73 MB');
});

test('the real list: every exercise of the lists has both files, a camera and steps inside the clip', async () => {
  const { readFileSync } = await import('node:fs');
  const { join } = await import('node:path');
  const read = (name: string) => JSON.parse(readFileSync(join(process.env.GYM_APP ?? process.cwd(), 'src/data', name), 'utf8'));
  const models = read('exercise-models.json') as Record<string, [number | string, number, string, number, string, number, number, number, number, number, unknown[]]>;
  const names = (read('exercise-index.json') as [string][]).map((row) => row[0]);
  const groups = read('exercise-groups.json') as Record<string, [number, number]>;
  const steps = read('exercise-steps.json') as Record<string, [string, ...(number | string)[]]>;
  assert.equal(names.length, 12069);
  assert.equal(new Set(names).size, 12069);
  assert.deepEqual(Object.keys(models).sort(), [...names].sort());
  assert.deepEqual(Object.keys(groups).sort(), [...names].sort());
  for (const [id, [library, bytes, code, maskBytes, maskCode, seconds, mid, height, x, z, views]] of Object.entries(models)) {
    assert.match(id, /^[a-z0-9-]+$/);
    // A corrected model has a new file name, like library/<id>-2.
    assert.ok(library === 0 || library === 1 || (typeof library === 'string' && /^(library|models)\/[a-z0-9-]+-\d+$/.test(library)), id);
    assert.ok(bytes > 1000 && bytes < 5 * 1024 * 1024 && maskBytes > 100 && maskBytes < 262144, `${id} sizes`);
    assert.match(code + maskCode, /^[0-9a-f]{24}$/);
    assert.ok([seconds, mid, height, x, z].every(Number.isFinite) && seconds > 0 && height > 0 && views.length === 3, `${id} camera`);
  }
  for (const [id, [, ...row]] of Object.entries(steps)) {
    assert.ok(row.length >= 2 && row.length % 2 === 0, `${id} steps`);
    for (let i = 0; i < row.length; i += 2) assert.ok(typeof row[i] === 'number' && (row[i] as number) <= models[id][5] && typeof row[i + 1] === 'string', `${id} step ${i / 2 + 1}`);
  }
});

test('a stuck download gives up, and Try again starts afresh (GYM-435)', async () => {
  const { store, requests } = fakeStore(['stuck']);
  const source = createModelSource({ find, address: ADDRESS, store, stuckMs: 40 });
  await assert.rejects(source.get('push-up'), (problem: ModelError) => problem.kind === 'slow' && problem.message === MESSAGES.slow);
  assert.ok((await source.get('push-up')).mask);
  assert.equal(requests.length, 3);
});

test('a slow download that keeps moving is not given up (GYM-435)', async () => {
  const { store } = fakeStore();
  const fast = store.download;
  store.download = async (url, e, onProgress, ...rest) => {
    for (let received = 1; received <= 5; received++) {
      await new Promise((next) => setTimeout(next, 25));
      onProgress({ received, total: e.bytes });
    }
    return fast(url, e, onProgress, ...rest);
  };
  const source = createModelSource({ find, address: ADDRESS, store, stuckMs: 60 });
  assert.ok((await source.get('push-up')).model);
});

test('joining a download under way hears at once how far it is (GYM-435)', async () => {
  const { store } = fakeStore(['stuck']);
  const source = createModelSource({ find, address: ADDRESS, store, stuckMs: 60 });
  const first = source.get('push-up').catch(() => null);
  await new Promise((next) => setTimeout(next, 10));
  const heard: Progress[] = [];
  const second = source.get('push-up', (p) => heard.push(p)).catch(() => null);
  await new Promise((next) => setTimeout(next, 10));
  assert.deepEqual(heard, [{ received: 0, total: size('push-up') }]);
  await Promise.all([first, second]);
});

test('a full phone is not called a missing connection, and Try again works once there is room (GYM-447)', async () => {
  const { store, requests } = fakeStore(['full']);
  const source = createModelSource({ find, address: ADDRESS, store });
  await assert.rejects(source.get('push-up'), (e: ModelError) => e.kind === 'full' && e.message === MESSAGES.full);
  assert.equal(requests.length, 1);
  assert.equal(await source.isSaved('push-up'), false);
  await source.get('push-up');
  assert.equal(await source.isSaved('push-up'), true);
});
