/// <reference types="node" />
/**
 * Node unit test for the model source rules (GYM-241, src/exercises/model-core.ts) with a fake store and a fake
 * network: bundled models, a saved copy used with no network, a broken download fetched once more, no connection,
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
  modelUrl,
  ServerAnswer,
  sizeText,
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
type Answer = 'ok' | 'damaged' | 'short' | 'offline' | 404 | 500;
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
