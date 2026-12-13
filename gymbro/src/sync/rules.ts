/**
 * Which rule decides when the device and the server disagree (GYM-18.6, Ryan's rule set for wave 1):
 * - "added only": set logs, comments, photos (and the other rows a person only ever adds). The server keeps
 *   every row once. A resend with the same id is ignored, never a second copy, and nothing overwrites a row.
 * - "newest wins": every other row the person edits (today's picks, the standard, the workout in progress...).
 *   The change made last, by its updated_at time, is kept, on the device and on the server.
 * - "server facts": the plan, developer status and other things only the server decides. The device never
 *   sends them, and whatever the server says replaces the device's copy.
 *
 * Table and column names follow supabase/SHAPES.md and the migrations. They are in this one file so a rename is one edit.
 */

import { stableId } from './ids';
import type { Row } from './types';

export type Rule = 'added-only' | 'newest-wins' | 'server-facts';

/** Table names the app writes or reads, as in supabase/SHAPES.md and the migrations. */
export const TABLES = {
  setLogs: 'set_logs',
  sessionExercises: 'session_exercises',
  comments: 'exercise_comments',
  commentLikes: 'comment_likes',
  suggestions: 'exercise_feedback',
  progressPhotos: 'progress_photos',
  // Today's picks are the person's 'planned' session for the day; Start workout turns the same row 'in_progress'.
  todayPicks: 'workout_sessions',
  workoutSettings: 'workout_settings',
  workoutInProgress: 'workout_sessions',
  profiles: 'profiles',
  entitlements: 'entitlements',
  proPeriods: 'pro_periods',
  accountRoles: 'account_roles',
  // Server wave 2 (Phase 0): column lists from the migrations' grants to authenticated.
  savedWorkouts: 'saved_workouts',
  savedWorkoutExercises: 'saved_workout_exercises',
  favorites: 'favorites',
  bodyWeightLogs: 'body_weight_logs',
  leaderboardPrefs: 'leaderboard_prefs',
  sharingSettings: 'sharing_settings',
  notificationPrefs: 'notification_prefs',
  // Read only: the Rust api writes both sides of the conversation (POST /v1/coach/messages).
  coachMessages: 'coach_messages',
} as const;

/**
 * How each table looks on the server.
 * - key: the column (or columns) that name one row. With one column the device's row id is that column's value
 *   (for workout_settings the person's id, for comment_likes the comment's id: one like per person per comment).
 *   With several columns the device id is stableId of their values joined by '/'.
 * - columns: what the app may send (the table's grants). Anything else stays on the device only.
 * - stamp: the time column pulls page by. Tables with no updated_at are only ever added to.
 */
export type TableShape = {
  key: readonly string[];
  columns?: readonly string[];
  stamp: 'updated_at' | 'created_at';
};

export const SHAPES: Record<string, TableShape> = {
  // warm_up, seconds (set_logs) and superset_group (session_exercises, saved_workout_exercises) arrive with
  // supabase/migrations/11915 (GYM-915). The app sends them only when a row carries them, so rows without them still
  // go to a server that has not had that migration yet.
  [TABLES.setLogs]: {
    key: ['id'],
    columns: ['id', 'user_id', 'session_id', 'exercise_id', 'set_number', 'weight', 'unit', 'reps', 'target_reps', 'done', 'half', 'drop_set', 'warm_up', 'seconds', 'logged_at', 'deleted_at', 'updated_at'],
    stamp: 'updated_at',
  },
  [TABLES.sessionExercises]: {
    key: ['session_id', 'exercise_id'],
    columns: ['session_id', 'exercise_id', 'user_id', 'position', 'swapped_out', 'rest_seconds', 'note', 'superset_group', 'deleted_at', 'updated_at'],
    stamp: 'updated_at',
  },
  [TABLES.workoutInProgress]: {
    key: ['id'],
    columns: ['id', 'user_id', 'status', 'day', 'time_zone', 'name', 'groups', 'current_exercise', 'started_at', 'finished_at', 'note', 'shared', 'deleted_at', 'updated_at'],
    stamp: 'updated_at',
  },
  [TABLES.workoutSettings]: {
    key: ['user_id'],
    // use_last_time and use_standard arrive with supabase/migrations/10000 (GYM-89.5).
    columns: ['user_id', 'goal', 'style', 'standard_sets', 'standard_reps', 'units', 'use_last_time', 'use_standard'],
    stamp: 'updated_at',
  },
  [TABLES.comments]: { key: ['id'], columns: ['id', 'exercise_id', 'parent_comment_id', 'body'], stamp: 'created_at' },
  [TABLES.commentLikes]: { key: ['comment_id'], columns: ['comment_id'], stamp: 'created_at' },
  [TABLES.suggestions]: { key: ['id'], columns: ['id', 'exercise_id', 'category', 'details', 'moment_seconds'], stamp: 'created_at' },
  [TABLES.progressPhotos]: {
    key: ['id'],
    columns: ['id', 'user_id', 'pose', 'storage_path', 'taken_on', 'body_weight', 'weight_unit'],
    stamp: 'created_at',
  },
  // Removing a saved workout sets removed_at (Recently removed can restore it).
  [TABLES.savedWorkouts]: {
    key: ['id'],
    columns: ['id', 'user_id', 'name', 'groups', 'saved_on', 'unit', 'is_coach', 'source_session_id', 'removed_at', 'updated_at'],
    stamp: 'updated_at',
  },
  // sets is jsonb: [{weight, reps, ...}] per planned set. Taking an exercise out sets deleted_at (10030), so the
  // removal reaches the person's other devices; putting it back sends deleted_at null.
  [TABLES.savedWorkoutExercises]: {
    key: ['saved_workout_id', 'exercise_id'],
    columns: ['saved_workout_id', 'exercise_id', 'user_id', 'position', 'sets', 'superset_group', 'deleted_at', 'updated_at'],
    stamp: 'updated_at',
  },
  // A star is removed with deleted_at, so the removal reaches the person's other devices.
  [TABLES.favorites]: {
    key: ['user_id', 'exercise_id'],
    columns: ['user_id', 'exercise_id', 'deleted_at', 'updated_at'],
    stamp: 'updated_at',
  },
  // user_id is filled by the server (auth.uid()); the app may not write it.
  [TABLES.bodyWeightLogs]: { key: ['id'], columns: ['id', 'weight', 'unit', 'logged_at'], stamp: 'created_at' },
  [TABLES.leaderboardPrefs]: {
    key: ['user_id'],
    columns: ['user_id', 'world', 'weight_class', 'ratio', 'age_group', 'ticked_classes', 'starred_classes', 'opening_sort', 'updated_at'],
    stamp: 'updated_at',
  },
  [TABLES.sharingSettings]: {
    key: ['user_id'],
    columns: ['user_id', 'workouts', 'stats', 'body_weight', 'photos', 'leaderboards', 'let_people_find_me', 'updated_at'],
    stamp: 'updated_at',
  },
  // updated_at is stamped by the server here (no grant), so it is compared, never sent.
  [TABLES.notificationPrefs]: {
    key: ['user_id'],
    columns: ['user_id', 'push_enabled', 'friend_request', 'request_accepted', 'friend_record', 'comment_replies', 'pro_ending'],
    stamp: 'updated_at',
  },
  [TABLES.coachMessages]: { key: ['id'], stamp: 'created_at' },
};

const DEFAULT_SHAPE: TableShape = { key: ['id'], stamp: 'updated_at' };

export function shapeOf(table: string): TableShape {
  return SHAPES[table] ?? DEFAULT_SHAPE;
}

/** The device id of a server row (see TableShape.key). */
export function deviceId(table: string, row: Row): string {
  const { key } = shapeOf(table);
  if (key.length === 1) return String(row[key[0]] ?? row.id);
  return stableId(key.map((k) => String(row[k])).join('/'));
}

/** A row from the server as the device keeps it: with its device id. */
export function fromServer(table: string, row: Row): Row {
  return { ...row, id: deviceId(table, row) };
}

const RULES: Record<string, Rule> = {
  // Set rows are planned first and checked off later (GYM-08), so they are edited: newest change wins. A resend
  // still names the same id, so a set is never saved twice.
  [TABLES.setLogs]: 'newest-wins',
  [TABLES.sessionExercises]: 'newest-wins',
  [TABLES.comments]: 'added-only',
  [TABLES.commentLikes]: 'added-only',
  [TABLES.suggestions]: 'added-only',
  [TABLES.progressPhotos]: 'added-only',
  [TABLES.workoutSettings]: 'newest-wins',
  [TABLES.workoutInProgress]: 'newest-wins',
  [TABLES.profiles]: 'newest-wins',
  [TABLES.entitlements]: 'server-facts',
  [TABLES.proPeriods]: 'server-facts',
  [TABLES.accountRoles]: 'server-facts',
  [TABLES.savedWorkouts]: 'newest-wins',
  [TABLES.savedWorkoutExercises]: 'newest-wins',
  [TABLES.favorites]: 'newest-wins',
  // A weigh-in is only ever added (no updated_at to compare).
  [TABLES.bodyWeightLogs]: 'added-only',
  [TABLES.leaderboardPrefs]: 'newest-wins',
  [TABLES.sharingSettings]: 'newest-wins',
  [TABLES.notificationPrefs]: 'newest-wins',
  [TABLES.coachMessages]: 'server-facts',
};

/**
 * Columns only the server decides, in any table. The device strips them before sending and always takes the
 * server's value when it pulls, even when its own copy of the row is newer.
 */
export const SERVER_COLUMNS = new Set([
  'plan',
  'is_developer',
  'is_owner',
  'role',
  'pro_until',
  'pro_ends_at',
  'logged_on_pro',
  'held_for_review',
  'created_at',
]);

export function ruleFor(table: string): Rule {
  return RULES[table] ?? 'newest-wins';
}

/** True when the device may queue changes to this table. */
export function canSend(table: string): boolean {
  return ruleFor(table) !== 'server-facts';
}

/**
 * The row as it goes to the server: without the columns only the server decides, without local-only fields,
 * and, for a known table, only the columns the app may send, with the device id in the key column.
 * updated_at rides along on stamped tables so the transport can compare times, even where the app may not
 * write it (the transport leaves it out of the values it sends).
 */
export function forServer(row: Row, table?: string): Row {
  const shape = table ? SHAPES[table] : undefined;
  if (!shape?.columns) {
    const out: Row = { id: row.id };
    for (const [key, value] of Object.entries(row)) {
      if (SERVER_COLUMNS.has(key) || key.startsWith('_')) continue;
      out[key] = value;
    }
    return out;
  }
  const allowed = new Set(shape.columns);
  const out = {} as Row;
  for (const [key, value] of Object.entries(row)) {
    if (SERVER_COLUMNS.has(key) || key.startsWith('_') || value === undefined) continue;
    if (allowed.has(key) || (key === 'updated_at' && shape.stamp === 'updated_at')) out[key] = value;
  }
  if (shape.key.length === 1 && shape.key[0] !== 'id' && out[shape.key[0]] === undefined) out[shape.key[0]] = row.id;
  if (!allowed.has('id')) delete (out as { id?: string }).id;
  return out;
}

function time(row: Row | undefined): number {
  const t = row?.updated_at ? Date.parse(row.updated_at) : NaN;
  return Number.isNaN(t) ? 0 : t;
}

/**
 * Merges what the server sent with the device's copy. Returns the row the device should keep.
 * `pendingHere` is true when the device still has an unsent change for this row.
 */
export function merge(table: string, local: Row | undefined, server: Row, pendingHere: boolean): Row {
  const rule = ruleFor(table);
  if (!local || rule === 'server-facts') return { ...server };
  if (rule === 'added-only') {
    // The row is the same everywhere once added. Keep the server's copy (it may carry server columns),
    // plus any local-only fields such as the "Sending" mark until the outbox clears it.
    return { ...localOnly(local), ...server };
  }
  // Newest wins, but server columns always come from the server.
  const keepLocal = pendingHere && time(local) > time(server);
  if (!keepLocal) return { ...localOnly(local), ...server };
  const out: Row = { ...local };
  for (const key of SERVER_COLUMNS) if (key in server) out[key] = server[key];
  return out;
}

function localOnly(row: Row): Row {
  const out: Row = { id: row.id };
  for (const [key, value] of Object.entries(row)) if (key.startsWith('_')) out[key] = value;
  return out;
}
