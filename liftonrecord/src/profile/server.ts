/**
 * The Profile server adapter (server wave 2, stream s9). Loaded only by profile/store.ts behind
 * `process.env.EXPO_PUBLIC_USE_SERVER === '1' ? require('./server') : null`, so with the switch off none of this
 * is in the bundle.
 *
 * It builds the real parts for server-core.ts: supabase-js for the tables, functions and Storage, the sync engine
 * for offline-first rows, fetchApi for DELETE /v1/account, and src/server/auth.ts for who is signed in.
 * Every function answers null when the server is not usable right now (switch on but no address, or signed out):
 * the store then keeps its stand-in behaviour.
 */

import { fetchApi } from '@/server/api';
import { currentUserId, signOut } from '@/server/auth';
import { getSupabase } from '@/server/client';
import { isServerOn } from '@/server/switch';
import { getSync } from '@/sync';
import { newId } from '@/sync/ids';

import { pickImage } from './picker';
import * as core from './server-core';
import type { PickedImage, ProfileDb, ProfileDeps, Row } from './server-core';
import type { Pose, Profile, ProgressPhoto } from './store';
import { dayNumber, type Height, type Weight } from './units';

type Supabase = NonNullable<ReturnType<typeof getSupabase>>;

/** supabase-js behind the small ProfileDb interface. */
export function supabaseDb(supabase: Supabase): ProfileDb {
  // The query builders of supabase-js are deeply generic; this file only needs eq and in, so it uses a small shape.
  type Filterable = { eq(column: string, value: unknown): Filterable; in(column: string, values: readonly unknown[]): Filterable };
  const filtered = <Q>(query: Q, filter: core.Filter): Q => {
    let q = query as unknown as Filterable;
    for (const [column, value] of Object.entries(filter)) q = Array.isArray(value) ? q.in(column, value) : q.eq(column, value);
    return q as unknown as Q;
  };
  return {
    async rpc(name, args) {
      const { data, error } = await supabase.rpc(name, args ?? {});
      return { data, error };
    },
    async select(table, filter, options) {
      let query = filtered(supabase.from(table).select('*'), filter);
      if (options?.order) query = query.order(options.order, { ascending: options.ascending ?? true });
      if (options?.limit) query = query.limit(options.limit);
      const { data, error } = await query;
      return { data: (data as Row[] | null) ?? null, error };
    },
    async update(table, filter, values) {
      const { error } = await filtered(supabase.from(table).update(values), filter);
      return { error };
    },
    async upsert(table, values, onConflict) {
      const { error } = await supabase.from(table).upsert(values, { onConflict });
      return { error };
    },
    async insert(table, values) {
      const { error } = await supabase.from(table).insert(values);
      return { error };
    },
    async remove(table, filter) {
      const { error } = await filtered(supabase.from(table).delete(), filter);
      return { error };
    },
    async upload(bucket, path, bytes, contentType) {
      const { error } = await supabase.storage.from(bucket).upload(path, bytes, { contentType, upsert: false });
      return { error: error ? { message: error.message, statusCode: (error as { statusCode?: string }).statusCode } : null };
    },
    async removeFiles(bucket, paths) {
      const { error } = await supabase.storage.from(bucket).remove(paths);
      return { error: error ? { message: error.message } : null };
    },
    async signedUrls(bucket, paths, seconds) {
      if (paths.length === 0) return {};
      const { data } = await supabase.storage.from(bucket).createSignedUrls(paths, seconds);
      const links: Record<string, string> = {};
      for (const item of data ?? []) if (item.path && item.signedUrl && !item.error) links[item.path] = item.signedUrl;
      return links;
    },
    async changeEmail(email) {
      const { error } = await supabase.auth.updateUser({ email });
      return { error: error ? { message: error.message } : null };
    },
  };
}

async function readFile(uri: string): Promise<ArrayBuffer> {
  const answer = await fetch(uri);
  if (!answer.ok) throw new Error(`Could not read ${uri}`);
  return answer.arrayBuffer();
}

/** The real parts, or null when the server cannot be used right now. */
export function liveDeps(): ProfileDeps | null {
  if (!isServerOn()) return null;
  const supabase = getSupabase();
  const userId = currentUserId();
  if (!supabase || !userId) return null;
  return {
    db: supabaseDb(supabase),
    userId,
    api: (path, init) => fetchApi(path, init),
    readFile,
    newUuid: newId,
    signOut,
    queue: async (table, row) => {
      const engine = getSync();
      if (!engine) return false;
      // Own-row tables (sharing_settings, notification_prefs) are keyed by the person's id.
      await engine.write(table, { ...row, id: String(row.id ?? row.user_id) });
      return true;
    },
    today: () => dayNumber(),
  };
}

/** True when the store should use the server instead of its stand-in. */
export function isLive(): boolean {
  return liveDeps() !== null;
}

type Live<T> = Promise<T | null>;
function withDeps<A extends unknown[], T>(run: (deps: ProfileDeps, ...args: A) => Promise<T>) {
  return (...args: A): Live<T> => {
    const deps = liveDeps();
    return deps ? run(deps, ...args) : Promise.resolve(null);
  };
}

/** The profile from the tables, plus the sign-in email and ways from the Supabase session. */
export const loadProfile = withDeps(async (deps) => {
  const result = await core.loadProfile(deps);
  const supabase = getSupabase();
  if (!result.ok || !supabase) return result;
  const { data } = await supabase.auth.getSession();
  const user = data.session?.user;
  if (user) {
    result.profile.email = user.email ?? '';
    result.profile.pendingEmail = user.new_email ?? '';
    const providers = new Set((user.identities ?? []).map((identity) => identity.provider));
    result.profile.signInWays = (['email', 'facebook'] as const).filter((way) => providers.has(way));
  }
  return result;
});
export const changeName = withDeps(core.changeName);
export const chooseTag = withDeps(core.chooseTag);
export const removeAvatar = withDeps(core.removeAvatar);
export const saveDetails = withDeps(core.saveDetails);
export const saveHeight = withDeps((deps, height: Height | null) => core.saveHeight(deps, height));
export const logWeight = withDeps((deps, weight: Weight) => core.logWeight(deps, weight));
export const saveSharing = withDeps(core.saveSharing);
export const saveNotices = withDeps(core.saveNotices);
export const deleteContactMatches = withDeps(core.deleteContactMatches);
export const deletePhotos = withDeps(core.deletePhotos);
export const deleteAllPhotos = withDeps(core.deleteAllPhotos);
export const setPhotoPermission = withDeps((deps, permission: Profile['photoPermission']) => core.setPhotoPermission(deps, permission));
export const deleteAccount = withDeps(core.deleteAccount);

const NO_PICKER = { ok: false as const, message: 'Choosing a photo is not set up in this build yet.' };

/** Pick a picture with the pluggable picker (picker.ts), then upload it as the profile picture. */
export const changeAvatar = withDeps(async (deps, pro: boolean) => {
  if (!pro) return core.uploadAvatar(deps, { uri: '' }, false);
  const picked: PickedImage | null = await pickImage();
  if (!picked) return NO_PICKER;
  return core.uploadAvatar(deps, picked, pro);
});

/** Pick a picture, then add it as today's progress photo for the pose. */
export const addPhoto = withDeps(async (deps, pose: Pose, weight: Weight | null, replace: ProgressPhoto | null) => {
  const picked = await pickImage();
  if (!picked) return NO_PICKER;
  return core.addPhoto(deps, pose, picked, weight, replace);
});
