/**
 * Reads and writes what the phone remembers (GYM-257) in the local store that already exists (src/sync/store):
 * the expo-sqlite database on phones, the browser's localStorage on the web, memory in tests. No second storage
 * system: it uses two tables of that store and one meta value.
 *
 *   phone_state     one row per small record (session picks, today's workout, settings ...), id = the record's key
 *   phone_finished  one row per finished or stopped workout, id = the moment it was finished
 *   phone.version   the version the data was written with (REMEMBER_VERSION)
 *
 * Nothing here can crash the app. A read that fails, or saved text that is not valid, gives a fresh start for that
 * record only and the problem is noted. A write that fails (storage full, database closed) is counted and the app
 * carries on; the next change tries again. Data written by a NEWER app version is never read and never written
 * over: the app then runs without remembering until it is updated.
 *
 * Writes go one after another through one queue, in the order asked, so a Finish (the finished workout first,
 * then the cleared workout in progress) lands in that order.
 */

import type { FinishedWorkout } from '../../state/today-workout';
import type { LocalStore, Row } from '../types';

import {
  FINISHED_TABLE,
  MIGRATIONS,
  REMEMBER_VERSION,
  SLICES,
  STATE_TABLE,
  VERSION_KEY,
  isObject,
  migrate,
  readFinished,
  readSavedWorkouts,
  readSession,
  readSettings,
  readStats,
  readToday,
  readWorkoutScreen,
  type Migration,
  type Remembered,
  type RememberedFinished,
  type SliceKey,
  type Stored,
  type Units,
} from './shape';

export type Loaded = Remembered & {
  /**
   * 'fresh'   nothing was saved yet
   * 'loaded'  saved data was read
   * 'newer'   the data was written by a newer app version: not read, and nothing is written this run
   * 'stuck'   older data with no way to convert it: not read, not written over
   * 'failed'  the local store could not be opened or read at all: the app runs in memory
   */
  status: 'fresh' | 'loaded' | 'newer' | 'stuck' | 'failed';
  /** The version found on the phone (0 when none). */
  version: number;
  /** What could not be read, in plain words, for the console and the tests. */
  problems: string[];
};

export type MemoryStatus = { writes: number; errors: number; lastError: string; readOnly: boolean };

type Options = {
  /** For tests: the version this app writes, and the steps from older versions. */
  version?: number;
  migrations?: Record<number, Migration>;
  now?: () => number;
};

function message(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export class PhoneMemory {
  private queue: Promise<void> = Promise.resolve();
  private readOnly = false;
  private versionWritten = false;
  private writes = 0;
  private errors = 0;
  private lastError = '';
  /** The finished workouts as last saved, by row id, to save only what changed. */
  private savedFinished = new Map<string, FinishedWorkout>();
  private readonly version: number;
  private readonly migrations: Record<number, Migration>;
  private readonly now: () => number;

  constructor(
    private store: LocalStore,
    options: Options = {}
  ) {
    this.version = options.version ?? REMEMBER_VERSION;
    this.migrations = options.migrations ?? MIGRATIONS;
    this.now = options.now ?? Date.now;
  }

  status(): MemoryStatus {
    return { writes: this.writes, errors: this.errors, lastError: this.lastError, readOnly: this.readOnly };
  }

  /** Resolves when every write asked for so far has been tried. */
  idle(): Promise<void> {
    return this.queue;
  }

  /** Reads everything saved. Never throws. */
  async load(): Promise<Loaded> {
    const problems: string[] = [];
    const empty = (status: Loaded['status'], version = 0): Loaded => ({ status, version, problems, finished: [] });

    let versionText: string | undefined;
    try {
      versionText = await this.store.getMeta(VERSION_KEY);
    } catch (error) {
      problems.push(`the local store could not be opened: ${message(error)}`);
      return empty('failed');
    }

    const state: Record<string, unknown> = {};
    const rowVersions: number[] = [];
    for (const key of SLICES) {
      try {
        const row = await this.store.getRow(STATE_TABLE, key);
        if (!row) continue;
        if (typeof row.v === 'number') rowVersions.push(row.v);
        if (isObject(row.body)) state[key] = row.body;
        else problems.push(`${key}: the saved record was not readable`);
      } catch (error) {
        problems.push(`${key}: ${message(error)}`);
      }
    }
    let finishedRows: Row[] = [];
    try {
      finishedRows = await this.store.listRows(FINISHED_TABLE);
    } catch (error) {
      problems.push(`finished workouts: ${message(error)}`);
    }
    for (const row of finishedRows) if (typeof row.v === 'number') rowVersions.push(row.v);

    const anything = Object.keys(state).length > 0 || finishedRows.length > 0;
    const stated = Number(versionText);
    // The version comes from the meta value; if that is missing or broken the rows say which version wrote them.
    const version = Number.isInteger(stated) && stated > 0 ? stated : rowVersions.length > 0 ? Math.max(...rowVersions) : anything ? 1 : 0;
    if (!anything && version <= this.version) return empty('fresh', version);
    if (version > this.version) {
      this.readOnly = true;
      problems.push(`saved by a newer app (version ${version}, this app reads ${this.version}): left as it is`);
      return empty('newer', version);
    }

    let stored: Stored = { version, state, finished: finishedRows };
    if (version < this.version) {
      const migrated = migrate(stored, this.migrations, this.version);
      if (!migrated) {
        this.readOnly = true;
        problems.push(`saved data of version ${version} could not be brought up to version ${this.version}: left as it is`);
        return empty('stuck', version);
      }
      stored = migrated;
      await this.rewrite(stored);
    }

    const finished: RememberedFinished[] = [];
    for (const raw of stored.finished) {
      const row = isObject(raw) ? raw : {};
      const workout = readFinished(row.workout);
      if (!workout) {
        problems.push('a finished workout was not readable and was left out');
        continue;
      }
      const unit: Units | undefined = row.unit === 'kg' || row.unit === 'lb' ? row.unit : undefined;
      finished.push(unit ? { ...workout, unit } : workout);
    }
    finished.sort((a, b) => b.finishedAt - a.finishedAt);
    this.savedFinished = new Map(finished.map((workout) => [String(workout.finishedAt), workout]));

    return {
      status: 'loaded',
      version: stored.version,
      problems,
      session: readSession(stored.state.session),
      today: readToday(stored.state.today),
      workoutScreen: readWorkoutScreen(stored.state.workout_screen),
      settings: readSettings(stored.state.settings),
      stats: readStats(stored.state.stats),
      savedWorkouts: readSavedWorkouts(stored.state.saved_workouts),
      finished,
    };
  }

  /** Saves one small record. Returns at once; the write waits its turn in the queue. */
  saveSlice(key: SliceKey, body: object): void {
    this.write(() => this.store.putRow(STATE_TABLE, this.stateRow(key, body)));
  }

  /**
   * Saves the list of finished workouts: only new or changed workouts are written, and a workout that left the
   * list (Back to the workout, Undo) has its row removed. `unitOf` gives the unit each workout's weights are in.
   */
  saveFinished(list: readonly FinishedWorkout[], unitOf: (workout: FinishedWorkout) => Units): void {
    const next = new Map<string, FinishedWorkout>();
    for (const workout of list) next.set(String(workout.finishedAt), workout);
    for (const [id, workout] of next) {
      if (this.savedFinished.get(id) === workout) continue;
      const row = this.finishedRow(id, workout, unitOf(workout));
      this.write(() => this.store.putRow(FINISHED_TABLE, row));
    }
    for (const id of this.savedFinished.keys()) {
      if (!next.has(id)) this.write(() => this.store.deleteRow(FINISHED_TABLE, id));
    }
    this.savedFinished = next;
  }

  /** Removes everything this file saved (and nothing else in the local store). */
  forget(): Promise<void> {
    this.savedFinished = new Map();
    this.write(async () => {
      for (const key of SLICES) await this.store.deleteRow(STATE_TABLE, key);
      for (const row of await this.store.listRows(FINISHED_TABLE)) await this.store.deleteRow(FINISHED_TABLE, row.id);
    });
    return this.queue;
  }

  /**
   * Erase everything on this phone (Settings, Ryan 2026-12-12): every row of the local store goes, data written by
   * a newer app included (the person asked for it). With the server switch off the local store holds nothing else.
   * Saving works again straight after, from version REMEMBER_VERSION. Resolves when done; false if it failed.
   */
  async erase(): Promise<boolean> {
    this.savedFinished = new Map();
    this.readOnly = false;
    this.versionWritten = false;
    const errorsBefore = this.errors;
    // Not through write(): that records the version first, and clear() would take it away again.
    this.queue = this.queue.then(async () => {
      try {
        await this.store.clear();
        this.writes += 1;
      } catch (error) {
        this.errors += 1;
        this.lastError = message(error);
      }
    });
    await this.queue;
    return this.errors === errorsBefore;
  }

  private stateRow(key: string, body: object): Row {
    return { id: key, v: this.version, updated_at: new Date(this.now()).toISOString(), body };
  }

  private finishedRow(id: string, workout: FinishedWorkout, unit: Units): Row {
    // The unit lives on the row, not inside the workout.
    const { unit: _unit, ...plain } = workout as RememberedFinished;
    return { id, v: this.version, updated_at: new Date(this.now()).toISOString(), unit, workout: plain };
  }

  /** After a version step: the converted data replaces the old rows, and only then is the new version recorded. */
  private async rewrite(stored: Stored): Promise<void> {
    // write() must not record the new version before the rows are converted.
    this.versionWritten = true;
    this.write(async () => {
      for (const [key, body] of Object.entries(stored.state)) {
        if (isObject(body)) await this.store.putRow(STATE_TABLE, this.stateRow(key, body));
      }
      for (const raw of stored.finished) {
        if (isObject(raw) && typeof raw.id === 'string') await this.store.putRow(FINISHED_TABLE, { ...raw, id: raw.id, v: this.version });
      }
      await this.store.setMeta(VERSION_KEY, String(this.version));
    });
    await this.queue;
  }

  private write(task: () => Promise<void>): void {
    if (this.readOnly) return;
    this.queue = this.queue.then(async () => {
      try {
        if (!this.versionWritten) {
          await this.store.setMeta(VERSION_KEY, String(this.version));
          this.versionWritten = true;
        }
        await task();
        this.writes += 1;
      } catch (error) {
        this.errors += 1;
        this.lastError = message(error);
      }
    });
  }
}
