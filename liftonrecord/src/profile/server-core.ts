/**
 * Profile, avatar, progress photos and Delete account against the server (server wave 2, stream s9; GYM-11,
 * GYM-12, GYM-20, GYM-66, GYM-94, GYM-164, GYM-175, GYM-201, GYM-207, GYM-208).
 *
 * The logic lives here with every outside part passed in (ProfileDeps), so node unit tests run it against a fake
 * database (server.test.ts). profile/server.ts builds the real parts from Supabase, the sync engine and the Rust
 * api. This file imports types only, so it pulls nothing into a bundle by itself.
 *
 * Table, column and function names are the real ones (migrations 1010, 1030, 1070, 1080, 4010, 4020, 4030, 9120;
 * avatars bucket from 10020):
 * - profiles: own row; the app may change first_name, last_name, phone, birth_year, height_value, height_unit.
 *   The name and number change only through change_profile_name and choose_tag.
 * - profile_cards.avatar_path: set only while the person is Pro and has a picture.
 * - Storage: avatars/<user id>/<uuid>.<ext> then set_avatar(path); progress-photos/<user id>/<uuid>.<ext> plus a
 *   progress_photos row. Paths always start with the user id (the bucket rules refuse anything else).
 * - body_weight_logs (added only), sharing_settings and notification_prefs (own row, newest wins).
 * - DELETE /v1/account {"confirm": true}: the Rust api removes every row, every Storage file and the login.
 */

import type { ApiErrorCode } from '../server/contracts';

import type { FriendShare, NoticeKind, Pose, Profile, ProgressPhoto } from './store';
import type { Height, Weight } from './units';

export type DbError = { message?: string; hint?: string | null; code?: string; statusCode?: string | number } | null;
export type Row = Record<string, unknown>;
export type Filter = Record<string, string | number | boolean | null | readonly string[]>;

/** The few database calls this adapter makes. server.ts implements them with supabase-js. */
export interface ProfileDb {
  rpc(name: string, args?: Row): Promise<{ data: unknown; error: DbError }>;
  select(table: string, filter: Filter, options?: { order?: string; ascending?: boolean; limit?: number }): Promise<{ data: Row[] | null; error: DbError }>;
  update(table: string, filter: Filter, values: Row): Promise<{ error: DbError }>;
  upsert(table: string, values: Row, onConflict: string): Promise<{ error: DbError }>;
  insert(table: string, values: Row): Promise<{ error: DbError }>;
  /** Deletes the rows matching every filter value (an array value means "one of"). */
  remove(table: string, filter: Filter): Promise<{ error: DbError }>;
  upload(bucket: string, path: string, bytes: ArrayBuffer, contentType: string): Promise<{ error: DbError }>;
  removeFiles(bucket: string, paths: string[]): Promise<{ error: DbError }>;
  /** Short-lived links to private files, by path. Paths that could not be signed are left out. */
  signedUrls(bucket: string, paths: string[], seconds: number): Promise<Record<string, string>>;
  /** Supabase auth: sends a confirm link to the new address. */
  changeEmail(email: string): Promise<{ error: DbError }>;
}

/** An error the Rust api answered with (src/server/api.ts ApiError), duck-typed so this file stays type-only. */
export type ApiFailure = { status: number; code: ApiErrorCode; message: string };

/** A picked image: a file address the platform can read, and its type. */
export type PickedImage = { uri: string; mimeType?: string | null };

export type ProfileDeps = {
  db: ProfileDb;
  userId: string;
  /** fetchApi from src/server/api.ts. */
  api: <T>(path: string, init: { method: 'DELETE' | 'POST' | 'GET'; body?: unknown }) => Promise<T>;
  /** Reads a picked file. */
  readFile: (uri: string) => Promise<ArrayBuffer>;
  /** A new random UUID. */
  newUuid: () => string;
  /** Signs out and clears the local sync store (src/server/auth.ts signOut). */
  signOut: () => Promise<void>;
  /**
   * Queues a row through the sync engine (offline first), when the engine is running. Returns false when there
   * is no engine, and the adapter then writes straight to the database.
   */
  queue?: (table: string, row: Row) => Promise<boolean>;
  /** Today's day number (units.ts dayNumber). */
  today: () => number;
};

export type Result<T = object> = ({ ok: true } & T) | { ok: false; message: string; code?: string };

const BUCKET_AVATARS = 'avatars';
const BUCKET_PHOTOS = 'progress-photos';
const LINK_SECONDS = 60 * 60;
const IMAGE_TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/jpg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

// ---- plain words for every refusal ---------------------------------------------------------------------------

export const MESSAGES = {
  needsProAvatar: 'Uploading a profile picture needs Pro. Free shows your initial.',
  offline: 'No connection. Try again when you are online.',
  failed: 'Something went wrong on our side. Try again in a minute.',
  badImage: 'Pick a JPEG, PNG or WebP picture.',
  ownerProtected: 'The owner account cannot be deleted. Nothing was deleted.',
  deleteOffline: 'Not deleted: no connection. Your account is unchanged. Try again when you are online.',
  deleteFailed: 'Not deleted: something went wrong on our side. Your account is unchanged. Try again later.',
  signedOut: 'Sign in first.',
} as const;

/** Errors the database gives in plain words with a fixed key in hint (supabase/SHAPES.md). Their message is shown as it is. */
const PLAIN_HINTS = new Set(['bad_name', 'tag_taken', 'too_soon', 'needs_pro', 'name_full', 'bad_tag', 'no_profile', 'not_signed_in', 'bad_path']);

function looksOffline(error: DbError): boolean {
  const text = `${error?.message ?? ''}`.toLowerCase();
  return text.includes('failed to fetch') || text.includes('network') || text.includes('offline');
}

/** A database refusal in plain words. */
export function dbMessage(error: DbError): string {
  if (!error) return '';
  if (error.hint && PLAIN_HINTS.has(error.hint) && error.message) return error.message;
  if (looksOffline(error)) return MESSAGES.offline;
  return MESSAGES.failed;
}

function fail(error: DbError): { ok: false; message: string; code?: string } {
  return { ok: false, message: dbMessage(error), code: error?.hint ?? undefined };
}

/** A storage refusal because of the bucket's rules (403, or the row level security words). */
function refusedByRules(error: DbError): boolean {
  if (!error) return false;
  const status = String(error.statusCode ?? '');
  return status === '403' || status === '401' || /row-level security|unauthorized|not allowed/i.test(error.message ?? '');
}

// ---- paths --------------------------------------------------------------------------------------------------

/** The file extension for a picked image, or null when the type is not one the buckets take. */
export function imageExtension(picked: PickedImage): string | null {
  const type = (picked.mimeType ?? '').toLowerCase();
  if (type) return IMAGE_TYPES[type] ?? null;
  const match = /\.(jpe?g|png|webp)(?:[?#].*)?$/i.exec(picked.uri);
  if (!match) return picked.uri.startsWith('data:image/') ? imageExtension({ uri: '', mimeType: picked.uri.slice(5, picked.uri.indexOf(';')) }) : null;
  const ext = match[1].toLowerCase();
  return ext === 'jpeg' ? 'jpg' : ext;
}

function contentType(ext: string): string {
  return ext === 'jpg' ? 'image/jpeg' : `image/${ext}`;
}

/** "<user id>/<uuid>.<ext>": the only shape the avatars and progress-photos buckets accept. */
export function filePath(userId: string, uuid: string, ext: string): string {
  return `${userId}/${uuid}.${ext}`;
}

// ---- reading the profile ------------------------------------------------------------------------------------

function dayOf(iso: unknown): number | null {
  if (typeof iso !== 'string' || !iso) return null;
  // A plain date (YYYY-MM-DD) is that calendar day; a time is the person's local day.
  const date = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? new Date(`${iso}T12:00:00`) : new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}

function isoDay(day: number): string {
  return new Date(day * 86400000).toISOString().slice(0, 10);
}

function weightOf(value: unknown, unit: unknown): Weight | null {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0 || (unit !== 'lb' && unit !== 'kg')) return null;
  return { unit, value: n };
}

const FRIEND_COLUMNS: Record<FriendShare, string> = {
  workouts: 'workouts',
  stats: 'stats',
  bodyWeight: 'body_weight',
  photos: 'photos',
  leaderboards: 'leaderboards',
};

const NOTICE_COLUMNS: Record<NoticeKind, string> = {
  friendRequest: 'friend_request',
  requestAccepted: 'request_accepted',
  friendRecord: 'friend_record',
  commentReplies: 'comment_replies',
};

/** What the server knows about the person, in the store's shape. Only the parts that loaded are given. */
export type ServerProfile = Partial<Profile> & { profileName?: string; avatarUrl?: string | null };

export async function loadProfile(deps: ProfileDeps): Promise<Result<{ profile: ServerProfile }>> {
  const { db, userId } = deps;
  const [own, card, weights, sharing, notices, photos, consent] = await Promise.all([
    db.select('profiles', { id: userId }, { limit: 1 }),
    db.select('profile_cards', { id: userId }, { limit: 1 }),
    db.select('body_weight_logs', { user_id: userId }, { order: 'logged_at', ascending: true, limit: 500 }),
    db.select('sharing_settings', { user_id: userId }, { limit: 1 }),
    db.select('notification_prefs', { user_id: userId }, { limit: 1 }),
    db.select('progress_photos', { user_id: userId }, { order: 'taken_on', ascending: true, limit: 500 }),
    db.select('photo_analysis_consent', { user_id: userId }, { limit: 1 }),
  ]);
  if (own.error) return fail(own.error);
  const profile: ServerProfile = {};
  const me = own.data?.[0];
  if (me) {
    profile.profileName = `${String(me.profile_name)}#${String(me.tag_number)}`;
    profile.firstName = String(me.first_name ?? '');
    profile.lastName = String(me.last_name ?? '');
    profile.phone = String(me.phone ?? '');
    profile.birthYear = me.birth_year == null ? '' : String(me.birth_year);
    const h = Number(me.height_value);
    profile.height = (me.height_unit === 'in' || me.height_unit === 'cm') && h > 0 ? ({ unit: me.height_unit, value: h } as Height) : null;
    profile.nameChangedDay = dayOf(me.name_changed_at);
  }
  if (!card.error) {
    const path = card.data?.[0]?.avatar_path;
    profile.hasPicture = typeof path === 'string' && path.length > 0;
    profile.avatarUrl = null;
    if (typeof path === 'string' && path) {
      const links = await db.signedUrls(BUCKET_AVATARS, [path], LINK_SECONDS);
      profile.avatarUrl = links[path] ?? null;
    }
  }
  if (!weights.error && weights.data) {
    profile.weighIns = weights.data.flatMap((row) => {
      const weight = weightOf(row.weight, row.unit);
      const day = dayOf(row.logged_at);
      return weight && day !== null ? [{ day, weight }] : [];
    });
  }
  if (!sharing.error) {
    const row = sharing.data?.[0] ?? {};
    profile.friends = Object.fromEntries(
      (Object.keys(FRIEND_COLUMNS) as FriendShare[]).map((key) => [key, row[FRIEND_COLUMNS[key]] === true])
    ) as Record<FriendShare, boolean>;
    profile.letPeopleFindMe = row.let_people_find_me === true;
  }
  if (!notices.error) {
    const row = notices.data?.[0];
    // No row yet means every notice is on (the table's defaults).
    profile.notices = Object.fromEntries(
      (Object.keys(NOTICE_COLUMNS) as NoticeKind[]).map((key) => [key, row ? row[NOTICE_COLUMNS[key]] !== false : true])
    ) as Record<NoticeKind, boolean>;
  }
  if (!photos.error && photos.data) {
    const rows = photos.data;
    const links = rows.length
      ? await db.signedUrls(BUCKET_PHOTOS, rows.map((row) => String(row.storage_path)), LINK_SECONDS)
      : {};
    profile.photos = rows.flatMap((row): ProgressPhoto[] => {
      const day = dayOf(row.taken_on);
      if (day === null) return [];
      const path = String(row.storage_path);
      return [{ id: String(row.id), pose: row.pose as Pose, day, weight: weightOf(row.body_weight, row.weight_unit), path, url: links[path] ?? null }];
    });
  }
  if (!consent.error) {
    const status = consent.data?.[0]?.status;
    profile.photoPermission = status === 'allowed' ? 'allowed' : status === 'not_now' ? 'notNow' : 'unasked';
  }
  return { ok: true, profile };
}

// ---- name, number and picture -------------------------------------------------------------------------------

/** Change the profile name, and on Pro the number too (GYM-11, GYM-169, GYM-170, GYM-197). */
export async function changeName(
  deps: ProfileDeps,
  name: string,
  tag: number | null
): Promise<Result<{ profileName: string; tagChanged: boolean }>> {
  const { data, error } = await deps.db.rpc('change_profile_name', { name: name.trim(), new_tag: tag });
  if (error) return fail(error);
  const row = (Array.isArray(data) ? data[0] : data) as Row | undefined;
  if (!row) return { ok: false, message: MESSAGES.failed };
  return { ok: true, profileName: `${String(row.profile_name)}#${String(row.tag_number)}`, tagChanged: row.tag_changed === true };
}

/** Pro: choose the number only (GYM-94, GYM-197). */
export async function chooseTag(deps: ProfileDeps, tag: number): Promise<Result<{ profileName: string }>> {
  const { data, error } = await deps.db.rpc('choose_tag', { new_tag: tag });
  if (error) return fail(error);
  const row = data as Row | null;
  if (!row) return { ok: false, message: MESSAGES.failed };
  return { ok: true, profileName: `${String(row.profile_name)}#${String(row.tag_number)}` };
}

/**
 * Upload a profile picture (GYM-94): the file goes to avatars/<user id>/<uuid>.<ext>, then set_avatar names it.
 * Free is refused before anything is sent; if the server still refuses (the plan ended a moment ago), the file
 * is removed again and the same plain words are shown.
 */
export async function uploadAvatar(deps: ProfileDeps, picked: PickedImage, pro: boolean): Promise<Result<{ path: string; url: string | null }>> {
  if (!pro) return { ok: false, message: MESSAGES.needsProAvatar, code: 'needs_pro' };
  const ext = imageExtension(picked);
  if (!ext) return { ok: false, message: MESSAGES.badImage };
  let bytes: ArrayBuffer;
  try {
    bytes = await deps.readFile(picked.uri);
  } catch {
    return { ok: false, message: MESSAGES.badImage };
  }
  const path = filePath(deps.userId, deps.newUuid(), ext);
  const sent = await deps.db.upload(BUCKET_AVATARS, path, bytes, contentType(ext));
  if (sent.error) {
    if (refusedByRules(sent.error)) return { ok: false, message: MESSAGES.needsProAvatar, code: 'needs_pro' };
    return fail(sent.error);
  }
  const named = await deps.db.rpc('set_avatar', { path });
  if (named.error) {
    await deps.db.removeFiles(BUCKET_AVATARS, [path]);
    if (named.error.hint === 'needs_pro') return { ok: false, message: MESSAGES.needsProAvatar, code: 'needs_pro' };
    return fail(named.error);
  }
  const links = await deps.db.signedUrls(BUCKET_AVATARS, [path], LINK_SECONDS);
  return { ok: true, path, url: links[path] ?? null };
}

/** Remove the picture (any plan). */
export async function removeAvatar(deps: ProfileDeps): Promise<Result> {
  const { error } = await deps.db.rpc('remove_avatar');
  return error ? fail(error) : { ok: true };
}

// ---- private details, body, sharing, notices ----------------------------------------------------------------

export async function saveDetails(
  deps: ProfileDeps,
  details: { firstName: string; lastName: string; phone: string; birthYear: string; newEmail?: string }
): Promise<Result> {
  const { error } = await deps.db.update('profiles', { id: deps.userId }, {
    first_name: details.firstName || null,
    last_name: details.lastName || null,
    phone: details.phone || null,
    birth_year: details.birthYear ? Number(details.birthYear) : null,
  });
  if (error) return fail(error);
  if (details.newEmail) {
    const sent = await deps.db.changeEmail(details.newEmail);
    if (sent.error) return fail(sent.error);
  }
  return { ok: true };
}

export async function saveHeight(deps: ProfileDeps, height: Height | null): Promise<Result> {
  const { error } = await deps.db.update('profiles', { id: deps.userId }, {
    height_value: height ? height.value : null,
    height_unit: height ? height.unit : null,
  });
  return error ? fail(error) : { ok: true };
}

/** Log a weigh-in (GYM-11). Queued offline when the sync engine runs; a resend with the same id is kept once. */
export async function logWeight(deps: ProfileDeps, weight: Weight, at = new Date()): Promise<Result<{ id: string }>> {
  const row = { id: deps.newUuid(), weight: weight.value, unit: weight.unit, logged_at: at.toISOString() };
  if (deps.queue && (await deps.queue('body_weight_logs', row))) return { ok: true, id: row.id };
  const { error } = await deps.db.insert('body_weight_logs', row);
  return error ? fail(error) : { ok: true, id: row.id };
}

async function saveOwnRow(deps: ProfileDeps, table: string, row: Row): Promise<Result> {
  const full = { user_id: deps.userId, ...row };
  if (deps.queue && (await deps.queue(table, full))) return { ok: true };
  const { error } = await deps.db.upsert(table, full, 'user_id');
  return error ? fail(error) : { ok: true };
}

/** What friends can see and Let people find me (GYM-20, GYM-201). */
export function saveSharing(deps: ProfileDeps, friends: Record<FriendShare, boolean>, letPeopleFindMe: boolean): Promise<Result> {
  const row: Row = { let_people_find_me: letPeopleFindMe };
  for (const key of Object.keys(FRIEND_COLUMNS) as FriendShare[]) row[FRIEND_COLUMNS[key]] = friends[key];
  return saveOwnRow(deps, 'sharing_settings', row);
}

/** Notices switches (GYM-136). */
export function saveNotices(deps: ProfileDeps, notices: Record<NoticeKind, boolean>): Promise<Result> {
  const row: Row = {};
  for (const key of Object.keys(NOTICE_COLUMNS) as NoticeKind[]) row[NOTICE_COLUMNS[key]] = notices[key];
  return saveOwnRow(deps, 'notification_prefs', row);
}

/** Delete my contact matches (GYM-164). Friends stay friends. */
export async function deleteContactMatches(deps: ProfileDeps): Promise<Result<{ deleted: number }>> {
  const { data, error } = await deps.db.rpc('delete_contact_matches');
  return error ? fail(error) : { ok: true, deleted: Number(data ?? 0) };
}

// ---- progress photos ----------------------------------------------------------------------------------------

/**
 * Add today's photo for a pose (GYM-12, GYM-174): the file goes to progress-photos/<user id>/<uuid>.<ext>, then
 * the row. Today's earlier photo of the same pose is replaced (its row and file go).
 */
export async function addPhoto(
  deps: ProfileDeps,
  pose: Pose,
  picked: PickedImage,
  weight: Weight | null,
  replace: ProgressPhoto | null
): Promise<Result<{ photo: ProgressPhoto }>> {
  const ext = imageExtension(picked);
  if (!ext) return { ok: false, message: MESSAGES.badImage };
  let bytes: ArrayBuffer;
  try {
    bytes = await deps.readFile(picked.uri);
  } catch {
    return { ok: false, message: MESSAGES.badImage };
  }
  const id = deps.newUuid();
  const path = filePath(deps.userId, id, ext);
  const sent = await deps.db.upload(BUCKET_PHOTOS, path, bytes, contentType(ext));
  if (sent.error) return fail(sent.error);
  const day = deps.today();
  const added = await deps.db.insert('progress_photos', {
    id,
    user_id: deps.userId,
    pose,
    storage_path: path,
    taken_on: isoDay(day),
    body_weight: weight ? weight.value : null,
    weight_unit: weight ? weight.unit : null,
  });
  if (added.error) {
    await deps.db.removeFiles(BUCKET_PHOTOS, [path]);
    return fail(added.error);
  }
  if (replace) await deletePhotos(deps, [replace]);
  const links = await deps.db.signedUrls(BUCKET_PHOTOS, [path], LINK_SECONDS);
  return { ok: true, photo: { id, pose, day, weight, path, url: links[path] ?? null } };
}

/** Delete some photos: their rows (posted comparisons go with them) and their files. */
export async function deletePhotos(deps: ProfileDeps, photos: ProgressPhoto[]): Promise<Result> {
  if (photos.length === 0) return { ok: true };
  const { error } = await deps.db.remove('progress_photos', { user_id: deps.userId, id: photos.map((p) => p.id) });
  if (error) return fail(error);
  const paths = photos.flatMap((p) => (p.path ? [p.path] : []));
  // A file left behind is invisible to everyone (its row is gone) and Delete account removes it later.
  if (paths.length) await deps.db.removeFiles(BUCKET_PHOTOS, paths);
  return { ok: true };
}

/** Delete all my photos (GYM-207): delete_all_my_photos removes the rows and names the files to remove. */
export async function deleteAllPhotos(deps: ProfileDeps): Promise<Result<{ deleted: number }>> {
  const { data, error } = await deps.db.rpc('delete_all_my_photos');
  if (error) return fail(error);
  const paths = (Array.isArray(data) ? data : []).map((item) => (typeof item === 'string' ? item : String((item as Row).delete_all_my_photos ?? ''))).filter(Boolean);
  if (paths.length) await deps.db.removeFiles(BUCKET_PHOTOS, paths);
  return { ok: true, deleted: paths.length };
}

/** Photo comparison permission (GYM-175): allowed, Not now, or taken back (no row: asked again next time). */
export async function setPhotoPermission(deps: ProfileDeps, permission: Profile['photoPermission']): Promise<Result> {
  if (permission === 'unasked') {
    const { error } = await deps.db.remove('photo_analysis_consent', { user_id: deps.userId });
    return error ? fail(error) : { ok: true };
  }
  const { error } = await deps.db.upsert(
    'photo_analysis_consent',
    { user_id: deps.userId, status: permission === 'allowed' ? 'allowed' : 'not_now', decided_at: new Date().toISOString() },
    'user_id'
  );
  return error ? fail(error) : { ok: true };
}

// ---- Delete account (GYM-208) -------------------------------------------------------------------------------

function asApiFailure(error: unknown): ApiFailure | null {
  if (error && typeof error === 'object' && 'code' in error && 'status' in error) return error as ApiFailure;
  return null;
}

/**
 * Delete account (GYM-208), after the person said yes twice: DELETE /v1/account {"confirm": true}. The api removes
 * every row, every Storage file and the login in one go. On success this device signs out and clears its store.
 * Nothing is removed on this device when the server refuses or cannot be reached.
 */
export async function deleteAccount(deps: ProfileDeps): Promise<Result> {
  try {
    await deps.api<{ deleted: true }>('/v1/account', { method: 'DELETE', body: { confirm: true } });
  } catch (error) {
    const failure = asApiFailure(error);
    if (failure?.code === 'owner_protected') return { ok: false, message: MESSAGES.ownerProtected, code: 'owner_protected' };
    if (failure?.code === 'offline') return { ok: false, message: MESSAGES.deleteOffline, code: 'offline' };
    if (failure?.code === 'unauthorized') return { ok: false, message: `Not deleted. ${MESSAGES.signedOut}`, code: 'unauthorized' };
    return { ok: false, message: MESSAGES.deleteFailed, code: failure?.code };
  }
  await deps.signOut();
  return { ok: true };
}
