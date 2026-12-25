/// <reference types="node" />
/**
 * Node unit test for the Profile server adapter (server wave 2, stream s9; GYM-94, GYM-12, GYM-207, GYM-208,
 * GYM-164). Run with scripts/check-profile-server.py, which compiles this file to plain JavaScript and runs it with
 * `node --test`. A fake database (FakeDb) records every call, and a fake api answers like src/server/api.ts
 * fetchApi does (an error answer becomes {status, code, message}; no answer becomes code "offline"). This file
 * may not import src/server itself (check-sync.py step 2), so the fake copies fetchApi's error shape.
 * Nothing here talks to a real server.
 */

import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as core from './server-core';
import type { DbError, Filter, ProfileDb, ProfileDeps, Row } from './server-core';

const USER = '11111111-2222-4333-8444-555555555555';
const OTHER = '99999999-2222-4333-8444-555555555555';

type Call = { op: string; args: unknown[] };

class FakeDb implements ProfileDb {
  calls: Call[] = [];
  tables: Record<string, Row[]> = {};
  rpcAnswers: Record<string, { data: unknown; error: DbError }> = {};
  uploadError: DbError = null;
  insertError: DbError = null;

  private log(op: string, ...args: unknown[]) {
    this.calls.push({ op, args });
  }
  ops(op: string) {
    return this.calls.filter((c) => c.op === op);
  }
  async rpc(name: string, args?: Row) {
    this.log('rpc', name, args);
    return this.rpcAnswers[name] ?? { data: null, error: null };
  }
  async select(table: string, filter: Filter) {
    this.log('select', table, filter);
    const rows = (this.tables[table] ?? []).filter((row) => Object.entries(filter).every(([k, v]) => row[k] === v));
    return { data: rows, error: null };
  }
  async update(table: string, filter: Filter, values: Row) {
    this.log('update', table, filter, values);
    return { error: null };
  }
  async upsert(table: string, values: Row, onConflict: string) {
    this.log('upsert', table, values, onConflict);
    return { error: null };
  }
  async insert(table: string, values: Row) {
    this.log('insert', table, values);
    return { error: this.insertError };
  }
  async remove(table: string, filter: Filter) {
    this.log('remove', table, filter);
    return { error: null };
  }
  async upload(bucket: string, path: string, _bytes: ArrayBuffer, contentType: string) {
    this.log('upload', bucket, path, contentType);
    return { error: this.uploadError };
  }
  async removeFiles(bucket: string, paths: string[]) {
    this.log('removeFiles', bucket, paths);
    return { error: null };
  }
  async signedUrls(bucket: string, paths: string[]) {
    this.log('signedUrls', bucket, paths);
    return Object.fromEntries(paths.map((p) => [p, `https://files.test/${bucket}/${p}?sig=1`]));
  }
  async changeEmail(email: string) {
    this.log('changeEmail', email);
    return { error: null };
  }
}

type FetchCall = { path: string; method: string; body: unknown };

/** Answers like fetchApi: the parsed body, or throws {status, code, message} (status 0 and "offline" with no answer). */
function makeDeps(db: FakeDb, answer: { status: number; body: string } | 'offline' = { status: 200, body: '{"deleted":true}' }) {
  const fetches: FetchCall[] = [];
  let signedOut = 0;
  let uuids = 0;
  const queued: { table: string; row: Row }[] = [];
  const api = async <T,>(path: string, init: { method: string; body?: unknown }): Promise<T> => {
    fetches.push({ path, method: init.method, body: init.body });
    if (answer === 'offline') throw Object.assign(new Error('offline'), { status: 0, code: 'offline' });
    const parsed = JSON.parse(answer.body) as { error?: { code: string; message: string } };
    if (answer.status >= 400) throw Object.assign(new Error(parsed.error?.message ?? ''), { status: answer.status, code: parsed.error?.code ?? 'internal' });
    return parsed as T;
  };
  const deps: ProfileDeps = {
    db,
    userId: USER,
    api,
    readFile: async () => new ArrayBuffer(8),
    newUuid: () => `aaaaaaaa-0000-4000-8000-00000000000${++uuids}`,
    signOut: async () => {
      signedOut++;
    },
    today: () => 20430,
  };
  return {
    deps,
    fetches,
    queued,
    signedOut: () => signedOut,
    withQueue(): ProfileDeps {
      return {
        ...deps,
        queue: async (table, row) => {
          queued.push({ table, row });
          return true;
        },
      };
    },
  };
}

// ---- avatar --------------------------------------------------------------------------------------------------

test('avatar: the file goes under the user id, then set_avatar names the same path', async () => {
  const db = new FakeDb();
  const { deps } = makeDeps(db);
  const result = await core.uploadAvatar(deps, { uri: 'file:///pic.jpeg', mimeType: 'image/jpeg' }, true);
  assert.equal(result.ok, true);
  const [upload] = db.ops('upload');
  assert.equal(upload.args[0], 'avatars');
  const path = String(upload.args[1]);
  assert.ok(path.startsWith(`${USER}/`), `path ${path} starts with the user id`);
  assert.match(path, /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.jpg$/);
  assert.equal(upload.args[2], 'image/jpeg');
  const setAvatar = db.ops('rpc').find((c) => c.args[0] === 'set_avatar');
  assert.deepEqual(setAvatar?.args[1], { path });
  assert.ok(result.ok && result.url?.includes(path));
});

test('avatar: the extension comes from the type, or the file name; other types are refused', () => {
  assert.equal(core.imageExtension({ uri: 'x', mimeType: 'image/png' }), 'png');
  assert.equal(core.imageExtension({ uri: 'file:///a/b.WEBP' }), 'webp');
  assert.equal(core.imageExtension({ uri: 'data:image/jpeg;base64,AAAA' }), 'jpg');
  assert.equal(core.imageExtension({ uri: 'x', mimeType: 'image/gif' }), null);
  assert.equal(core.filePath(USER, 'u', 'png'), `${USER}/u.png`);
});

test('avatar: Free is refused with the needs_pro words and nothing is sent', async () => {
  const db = new FakeDb();
  const { deps } = makeDeps(db);
  const result = await core.uploadAvatar(deps, { uri: 'file:///pic.png', mimeType: 'image/png' }, false);
  assert.deepEqual(result, { ok: false, message: core.MESSAGES.needsProAvatar, code: 'needs_pro' });
  assert.equal(db.calls.length, 0);
});

test('avatar: the bucket refuses a Free upload (403) with the same needs_pro words', async () => {
  const db = new FakeDb();
  db.uploadError = { message: 'new row violates row-level security policy', statusCode: '403' };
  const { deps } = makeDeps(db);
  const result = await core.uploadAvatar(deps, { uri: 'file:///pic.png', mimeType: 'image/png' }, true);
  assert.equal(result.ok, false);
  assert.equal(!result.ok && result.code, 'needs_pro');
  assert.equal(db.ops('rpc').length, 0, 'set_avatar is never called');
});

test('avatar: set_avatar refuses (Pro ended a moment ago): the uploaded file is removed again', async () => {
  const db = new FakeDb();
  db.rpcAnswers.set_avatar = { data: null, error: { message: 'Uploading a profile picture needs Pro.', hint: 'needs_pro' } };
  const { deps } = makeDeps(db);
  const result = await core.uploadAvatar(deps, { uri: 'file:///pic.png', mimeType: 'image/png' }, true);
  assert.equal(!result.ok && result.message, core.MESSAGES.needsProAvatar);
  const uploaded = String(db.ops('upload')[0].args[1]);
  assert.deepEqual(db.ops('removeFiles')[0].args, ['avatars', [uploaded]]);
});

test('avatar: remove calls remove_avatar', async () => {
  const db = new FakeDb();
  const { deps } = makeDeps(db);
  assert.deepEqual(await core.removeAvatar(deps), { ok: true });
  assert.equal(db.ops('rpc')[0].args[0], 'remove_avatar');
});

// ---- name ----------------------------------------------------------------------------------------------------

test('name: a saved change gives the new name and number', async () => {
  const db = new FakeDb();
  db.rpcAnswers.change_profile_name = { data: [{ profile_name: 'Bear', tag_number: 42, tag_changed: true }], error: null };
  const { deps } = makeDeps(db);
  const result = await core.changeName(deps, '  Bear ', null);
  assert.deepEqual(result, { ok: true, profileName: 'Bear#42', tagChanged: true });
  assert.deepEqual(db.ops('rpc')[0].args, ['change_profile_name', { name: 'Bear', new_tag: null }]);
});

test('name: refusals show the database words (tag_taken, too_soon); unknown errors get a plain line', async () => {
  const db = new FakeDb();
  const { deps } = makeDeps(db);
  db.rpcAnswers.change_profile_name = { data: null, error: { message: 'That name and number is taken. Pick a different number.', hint: 'tag_taken' } };
  const taken = await core.changeName(deps, 'Bear', 7);
  assert.deepEqual(taken, { ok: false, message: 'That name and number is taken. Pick a different number.', code: 'tag_taken' });
  db.rpcAnswers.change_profile_name = { data: null, error: { message: 'duplicate key value violates unique constraint "x"', code: '23505' } };
  const odd = await core.changeName(deps, 'Bear', 7);
  assert.equal(!odd.ok && odd.message, core.MESSAGES.failed);
  db.rpcAnswers.change_profile_name = { data: null, error: { message: 'TypeError: Failed to fetch' } };
  const offline = await core.changeName(deps, 'Bear', 7);
  assert.equal(!offline.ok && offline.message, core.MESSAGES.offline);
});

// ---- body, sharing, notices, contacts ------------------------------------------------------------------------

test('weigh-in: queued through the sync engine without user_id (the server fills it)', async () => {
  const db = new FakeDb();
  const made = makeDeps(db);
  const result = await core.logWeight(made.withQueue(), { unit: 'lb', value: 205.5 }, new Date('2026-12-08T10:00:00Z'));
  assert.equal(result.ok, true);
  assert.equal(made.queued.length, 1);
  assert.equal(made.queued[0].table, 'body_weight_logs');
  assert.deepEqual(Object.keys(made.queued[0].row).sort(), ['id', 'logged_at', 'unit', 'weight']);
  assert.equal(db.calls.length, 0);
});

test('weigh-in: with no sync engine it is inserted straight away', async () => {
  const db = new FakeDb();
  const { deps } = makeDeps(db);
  await core.logWeight(deps, { unit: 'kg', value: 90 });
  assert.equal(db.ops('insert')[0].args[0], 'body_weight_logs');
});

test('sharing and notices: own row keyed by the user id with the real column names', async () => {
  const db = new FakeDb();
  const made = makeDeps(db);
  await core.saveSharing(made.deps, { workouts: true, stats: false, bodyWeight: true, photos: false, leaderboards: true }, true);
  assert.deepEqual(db.ops('upsert')[0].args, [
    'sharing_settings',
    { user_id: USER, let_people_find_me: true, workouts: true, stats: false, body_weight: true, photos: false, leaderboards: true },
    'user_id',
  ]);
  await core.saveNotices(made.withQueue(), { friendRequest: false, requestAccepted: true, friendRecord: true, commentReplies: false });
  assert.deepEqual(made.queued[0], {
    table: 'notification_prefs',
    row: { user_id: USER, friend_request: false, request_accepted: true, friend_record: true, comment_replies: false },
  });
});

test('contacts: Delete my contact matches calls delete_contact_matches', async () => {
  const db = new FakeDb();
  db.rpcAnswers.delete_contact_matches = { data: 3, error: null };
  const { deps } = makeDeps(db);
  assert.deepEqual(await core.deleteContactMatches(deps), { ok: true, deleted: 3 });
});

test('details: the private columns are updated on the own row, and a new email asks for a confirm link', async () => {
  const db = new FakeDb();
  const { deps } = makeDeps(db);
  await core.saveDetails(deps, { firstName: 'Ryan', lastName: '', phone: '', birthYear: '1984', newEmail: 'new@example.com' });
  assert.deepEqual(db.ops('update')[0].args, ['profiles', { id: USER }, { first_name: 'Ryan', last_name: null, phone: null, birth_year: 1984 }]);
  assert.deepEqual(db.ops('changeEmail')[0].args, ['new@example.com']);
});

// ---- progress photos -----------------------------------------------------------------------------------------

test('photos: added under the user id with a row naming the file; today\'s old photo of that pose goes', async () => {
  const db = new FakeDb();
  const { deps } = makeDeps(db);
  const old = { id: 'old-1', pose: 'front' as const, day: 20430, weight: null, path: `${USER}/old.jpg` };
  const result = await core.addPhoto(deps, 'front', { uri: 'file:///p.jpg', mimeType: 'image/jpeg' }, { unit: 'lb', value: 200 }, old);
  assert.equal(result.ok, true);
  const path = String(db.ops('upload')[0].args[1]);
  assert.equal(db.ops('upload')[0].args[0], 'progress-photos');
  assert.ok(path.startsWith(`${USER}/`));
  const row = db.ops('insert')[0].args[1] as Row;
  assert.equal(row.storage_path, path);
  assert.equal(row.user_id, USER);
  assert.equal(row.taken_on, new Date(20430 * 86400000).toISOString().slice(0, 10));
  assert.deepEqual([row.body_weight, row.weight_unit], [200, 'lb']);
  assert.deepEqual(db.ops('remove')[0].args, ['progress_photos', { user_id: USER, id: ['old-1'] }]);
  assert.deepEqual(db.ops('removeFiles')[0].args, ['progress-photos', [`${USER}/old.jpg`]]);
  assert.ok(result.ok && result.photo.url?.includes(path));
});

test('photos: a refused row removes the uploaded file again', async () => {
  const db = new FakeDb();
  db.insertError = { message: 'new row violates row-level security policy' };
  const { deps } = makeDeps(db);
  const result = await core.addPhoto(deps, 'side', { uri: 'file:///p.png', mimeType: 'image/png' }, null, null);
  assert.equal(result.ok, false);
  assert.deepEqual(db.ops('removeFiles')[0].args, ['progress-photos', [String(db.ops('upload')[0].args[1])]]);
});

test('photos: Delete all calls delete_all_my_photos and removes every file it names', async () => {
  const db = new FakeDb();
  db.rpcAnswers.delete_all_my_photos = { data: [`${USER}/a.jpg`, `${USER}/b.png`], error: null };
  const { deps } = makeDeps(db);
  assert.deepEqual(await core.deleteAllPhotos(deps), { ok: true, deleted: 2 });
  assert.deepEqual(db.ops('removeFiles')[0].args, ['progress-photos', [`${USER}/a.jpg`, `${USER}/b.png`]]);
});

test('photos: permission taken back deletes the consent row; Allow saves it', async () => {
  const db = new FakeDb();
  const { deps } = makeDeps(db);
  await core.setPhotoPermission(deps, 'unasked');
  assert.deepEqual(db.ops('remove')[0].args, ['photo_analysis_consent', { user_id: USER }]);
  await core.setPhotoPermission(deps, 'allowed');
  const [table, row, conflict] = db.ops('upsert')[0].args as [string, Row, string];
  assert.deepEqual([table, row.status, row.user_id, conflict], ['photo_analysis_consent', 'allowed', USER, 'user_id']);
});

// ---- load ----------------------------------------------------------------------------------------------------

test('load: the server rows map to the store shape, reading only the own rows', async () => {
  const db = new FakeDb();
  db.tables = {
    profiles: [{ id: USER, profile_name: 'TheBigOso', tag_number: 1234, first_name: 'Ryan', last_name: null, phone: null, birth_year: 1984, height_value: 71, height_unit: 'in', name_changed_at: null }],
    profile_cards: [{ id: USER, avatar_path: `${USER}/me.jpg` }, { id: OTHER, avatar_path: `${OTHER}/x.jpg` }],
    body_weight_logs: [{ user_id: USER, weight: 210.5, unit: 'lb', logged_at: '2026-12-01T15:00:00Z' }],
    sharing_settings: [{ user_id: USER, workouts: true, stats: false, body_weight: false, photos: true, leaderboards: false, let_people_find_me: true }],
    progress_photos: [{ user_id: USER, id: 'p1', pose: 'back', storage_path: `${USER}/p1.jpg`, taken_on: '2026-11-20', body_weight: null, weight_unit: null }],
  };
  const { deps } = makeDeps(db);
  const result = await core.loadProfile(deps);
  assert.equal(result.ok, true);
  if (!result.ok) return;
  const p = result.profile;
  assert.equal(p.profileName, 'TheBigOso#1234');
  assert.equal(p.birthYear, '1984');
  assert.deepEqual(p.height, { unit: 'in', value: 71 });
  assert.equal(p.hasPicture, true);
  assert.ok(p.avatarUrl?.includes(`${USER}/me.jpg`));
  assert.equal(p.weighIns?.length, 1);
  assert.deepEqual(p.weighIns?.[0].weight, { unit: 'lb', value: 210.5 });
  assert.equal(p.friends?.workouts, true);
  assert.equal(p.friends?.photos, true);
  assert.equal(p.letPeopleFindMe, true);
  assert.deepEqual(p.notices, { friendRequest: true, requestAccepted: true, friendRecord: true, commentReplies: true }, 'no row: every notice on');
  assert.equal(p.photos?.[0].pose, 'back');
  assert.equal(p.photos?.[0].path, `${USER}/p1.jpg`);
  assert.equal(p.photoPermission, 'unasked');
  for (const call of db.ops('select')) {
    const filter = call.args[1] as Filter;
    assert.equal(filter.id ?? filter.user_id, USER, `${String(call.args[0])} is read for the signed-in person only`);
  }
});

// ---- Delete account (GYM-208) --------------------------------------------------------------------------------

test('delete account: DELETE /v1/account with {"confirm": true}, then sign out', async () => {
  const db = new FakeDb();
  const made = makeDeps(db);
  const result = await core.deleteAccount(made.deps);
  assert.deepEqual(result, { ok: true });
  assert.equal(made.fetches.length, 1);
  assert.deepEqual(made.fetches[0], { path: '/v1/account', method: 'DELETE', body: { confirm: true } });
  assert.equal(made.signedOut(), 1);
});

test('delete account: the owner gets 403 owner_protected in plain words and stays signed in', async () => {
  const db = new FakeDb();
  const made = makeDeps(db, { status: 403, body: '{"error":{"code":"owner_protected","message":"the owner account cannot be deleted"}}' });
  const result = await core.deleteAccount(made.deps);
  assert.deepEqual(result, { ok: false, message: core.MESSAGES.ownerProtected, code: 'owner_protected' });
  assert.equal(made.signedOut(), 0);
});

test('delete account: no connection deletes nothing and keeps the person signed in', async () => {
  const db = new FakeDb();
  const made = makeDeps(db, 'offline');
  const result = await core.deleteAccount(made.deps);
  assert.deepEqual(result, { ok: false, message: core.MESSAGES.deleteOffline, code: 'offline' });
  assert.equal(made.signedOut(), 0);
});

test('delete account: a server failure says nothing was deleted', async () => {
  const db = new FakeDb();
  const made = makeDeps(db, { status: 500, body: '{"error":{"code":"internal","message":"boom"}}' });
  const result = await core.deleteAccount(made.deps);
  assert.equal(!result.ok && result.message, core.MESSAGES.deleteFailed);
  assert.equal(made.signedOut(), 0);
});
