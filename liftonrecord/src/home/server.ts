/**
 * Server adapter for the workout history behind Favorites, Recent workouts and "Last time" (server wave 2,
 * GYM-86, GYM-14, GYM-143, GYM-89.4). Loaded only in server builds (src/workout/server.ts drives it).
 *
 * The history is the person's finished and stopped workouts, newest first, read page by page (20 workouts a page)
 * and turned into one line per exercise (loadHistory in src/sync/domain.ts). It replaces session.history, the
 * stand-in list. Exercises picked today that are not in the pages read so far get their line from
 * get_last_session, so "Last time" works for anything done before.
 */

import { getSupabase } from '@/server/client';
import { isServerOn } from '@/server/switch';
import { daysBetween, lastTimeFromRows, loadHistory, localDay, type HistoryItem, type PastSession } from '@/sync';
import { exerciseById } from '@/pick/library';
import { getSession, setSession } from '@/state/session';

import type { HistoryEntry, PastWorkout } from './history';

const PAGE = 20;

// The foreign key names pick the direct link from a workout to its rows (set_logs could also join a workout to
// session_exercises, which PostgREST would otherwise call ambiguous).
const COLUMNS =
  'id, day, status, name, started_at, finished_at, ' +
  'set_logs!set_logs_session_id_user_id_fkey(exercise_id, set_number, weight, unit, reps, half, done, deleted_at), ' +
  'session_exercises!session_exercises_session_id_user_id_fkey(exercise_id, deleted_at)';

let paging = { userId: '', nextPage: 0, more: true, seen: new Set<string>() };

function nameOf(id: string) {
  return exerciseById(id)?.name ?? id.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

/** One history line as Home and the Workout screen read it. */
export function toEntry(item: HistoryItem): HistoryEntry {
  return { id: item.exerciseId, name: nameOf(item.exerciseId), daysAgo: item.daysAgo, sets: item.sets, reps: item.reps, kg: item.kg, weight: item.weight, unit: item.unit };
}

/** One whole workout as Home's Recent workouts and the calendar read it (GYM-344). */
export function toPastWorkout(item: PastSession): PastWorkout {
  const exercises = item.exercises.map((exercise) => ({ id: exercise.exerciseId, name: nameOf(exercise.exerciseId), sets: exercise.sets }));
  const groups = [...new Set(exercises.map((exercise) => exerciseById(exercise.id)?.group).filter((group): group is string => !!group))];
  return { id: item.id, name: item.name, groups, daysAgo: item.daysAgo, startedAt: item.startedAt, finishedAt: item.finishedAt, exercises };
}

function fetcher(userId: string) {
  const supabase = isServerOn() ? getSupabase() : null;
  if (!supabase) return null;
  return (from: number, to: number) =>
    supabase
      .from('workout_sessions')
      .select(COLUMNS)
      // Own workouts only (friends never read sessions, but the filter keeps the read plain).
      .eq('user_id', userId)
      .in('status', ['finished', 'stopped'])
      .is('deleted_at', null)
      .order('day', { ascending: false })
      .order('finished_at', { ascending: false, nullsFirst: false })
      .range(from, to);
}

/** Reads the first pages again and replaces session.history. Returns false when it could not read. */
export async function refreshHistory(userId: string): Promise<boolean> {
  const fetchPage = fetcher(userId);
  if (!fetchPage) return false;
  const seen = new Set<string>();
  const answer = await loadHistory(fetchPage, { today: localDay(), pageSize: PAGE, want: 30, maxPages: 3, seen });
  if (!answer.ok) return false;
  paging = { userId, nextPage: answer.nextPage, more: answer.more, seen };
  setSession({ history: answer.items.map(toEntry), pastWorkouts: answer.workouts.map(toPastWorkout) });
  return true;
}

/** Reads the next pages and adds their exercises to the end of session.history. False when there is no more. */
export async function loadMoreHistory(userId: string): Promise<boolean> {
  if (paging.userId !== userId || !paging.more) return false;
  const fetchPage = fetcher(userId);
  if (!fetchPage) return false;
  const answer = await loadHistory(fetchPage, { today: localDay(), pageSize: PAGE, want: 20, startPage: paging.nextPage, seen: paging.seen });
  if (!answer.ok) return false;
  paging = { ...paging, nextPage: answer.nextPage, more: answer.more };
  const session = getSession();
  if (answer.workouts.length) {
    setSession({
      history: [...session.history, ...answer.items.map(toEntry)],
      pastWorkouts: [...session.pastWorkouts, ...answer.workouts.map(toPastWorkout)],
    });
  }
  return answer.more;
}

/** GYM-89.4: last time for picked exercises that are not in the history read so far (get_last_session). */
export async function fillLastTimes(ids: string[]) {
  const supabase = isServerOn() ? getSupabase() : null;
  if (!supabase) return;
  const known = new Set(getSession().history.map((h) => h.id));
  const today = localDay();
  const found: HistoryEntry[] = [];
  for (const id of ids) {
    if (known.has(id)) continue;
    const { data, error } = await supabase.rpc('get_last_session', { p_exercise_id: id });
    if (error || !Array.isArray(data)) continue;
    const last = lastTimeFromRows(data);
    if (!last) continue;
    found.push({ id, name: nameOf(id), daysAgo: daysBetween(last.day, today), sets: last.sets, reps: last.reps, kg: last.kg, weight: last.weight, unit: last.unit });
  }
  if (!found.length) return;
  const history = [...getSession().history.filter((h) => !found.some((f) => f.id === h.id)), ...found].sort((a, b) => a.daysAgo - b.daysAgo);
  setSession({ history });
}

/** Signed out: forget the pages read. */
export function resetHistory() {
  paging = { userId: '', nextPage: 0, more: true, seen: new Set<string>() };
}
