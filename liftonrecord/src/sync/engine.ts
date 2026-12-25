/**
 * The sync engine (GYM-18.6): every write goes to the device first and shows at once, then waits in the outbox
 * until the server confirms it. When the signal comes back the outbox is sent; a failed send is tried again
 * after a growing wait (backoff.ts). Pulls bring the server's rows down and merge them by the rules in rules.ts.
 *
 * Pure TypeScript with no React Native imports, so the node unit test can drive it with a fake server.
 * The app gets its one engine from src/sync/index.ts, and only when the server switch is on.
 */

import { newId } from './ids';
import { Outbox, type FlushResult } from './outbox';
import { canSend, merge, ruleFor, shapeOf } from './rules';
import type { LocalStore, Row, Transport } from './types';

export type SyncStatus = {
  online: boolean;
  /** Changes waiting to be sent (including ones waiting for their next try). */
  pending: number;
  /** Changes the server refused for good (shown in the developer panel). */
  stuck: number;
  /** A send is running now. */
  syncing: boolean;
  lastError?: string;
};

/** Local-only mark on a row while it has unsent changes. Screens show "Sending" for it (GYM-63.3). */
export const PENDING = '_pending';

type Timers = {
  setTimeout: (fn: () => void, ms: number) => unknown;
  clearTimeout: (handle: unknown) => void;
};

export type EngineOptions = {
  store: LocalStore;
  transport: Transport;
  now?: () => number;
  spread?: () => number;
  timers?: Timers;
  online?: boolean;
};

export class SyncEngine {
  readonly store: LocalStore;
  readonly outbox: Outbox;
  private transport: Transport;
  private now: () => number;
  private timers: Timers;
  private timer: unknown = null;
  private started = false;
  private status: SyncStatus;
  private listeners = new Set<(status: SyncStatus) => void>();
  private lastTick = 0;

  constructor(options: EngineOptions) {
    this.store = options.store;
    this.transport = options.transport;
    this.now = options.now ?? Date.now;
    this.timers = options.timers ?? {
      setTimeout: (fn, ms) => setTimeout(fn, ms),
      clearTimeout: (handle) => clearTimeout(handle as ReturnType<typeof setTimeout>),
    };
    // The outbox sends oldest first by madeAt. Two writes in the same millisecond (a session row and then its
    // first set, say) must keep the order they were made in, so the outbox gets a clock that never repeats.
    const clock = options.now ?? Date.now;
    this.outbox = new Outbox(this.store, () => (this.lastTick = Math.max(clock(), this.lastTick + 1)), options.spread);
    this.status = { online: options.online ?? true, pending: 0, stuck: 0, syncing: false };
  }

  // ---- status -------------------------------------------------------------------------------------------

  getStatus(): SyncStatus {
    return this.status;
  }

  subscribe(listener: (status: SyncStatus) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private setStatus(change: Partial<SyncStatus>) {
    this.status = { ...this.status, ...change };
    this.listeners.forEach((listener) => listener(this.status));
  }

  private async countOutbox() {
    const all = await this.outbox.all();
    // After a restart, new changes still go after the ones kept from before.
    for (const change of all) if (change.madeAt > this.lastTick) this.lastTick = change.madeAt;
    this.setStatus({
      pending: all.filter((c) => c.state === 'waiting').length,
      stuck: all.filter((c) => c.state === 'stuck').length,
    });
  }

  // ---- life cycle -----------------------------------------------------------------------------------------

  /** Starts sending: right away if online, and again whenever the signal comes back. */
  async start() {
    this.started = true;
    await this.countOutbox();
    if (this.status.online) await this.sync();
    else await this.schedule();
  }

  stop() {
    this.started = false;
    if (this.timer !== null) this.timers.clearTimeout(this.timer);
    this.timer = null;
  }

  /** Network status from network.ts. Coming back online sends the outbox at once, without waiting for a retry time. */
  async setOnline(online: boolean) {
    const cameBack = online && !this.status.online;
    this.setStatus({ online });
    if (cameBack && this.started) {
      // Signal is back: anything waiting for a retry time may go now.
      for (const change of await this.outbox.all()) {
        if (change.state === 'waiting' && change.nextTryAt > this.now()) {
          await this.store.outboxPut({ ...change, nextTryAt: 0 });
        }
      }
      await this.sync();
    }
  }

  // ---- writes ---------------------------------------------------------------------------------------------

  /**
   * Saves a row on the device and queues it for the server. Gives the row a device-made id when it has none
   * and stamps updated_at. Returns the row as saved (with its id), so the screen can show it straight away.
   */
  async write(table: string, values: Omit<Row, 'id'> & { id?: string }): Promise<Row> {
    if (!canSend(table)) throw new Error(`${table} is decided by the server; the app never writes it.`);
    const id = values.id ?? newId();
    const existing = await this.store.getRow(table, id);
    if (existing && ruleFor(table) === 'added-only') return existing; // already added: never a second copy
    const row: Row = { ...(existing ?? {}), ...values, id, updated_at: new Date(this.now()).toISOString() };
    await this.store.putRow(table, { ...row, [PENDING]: true });
    await this.outbox.add(table, existing ? 'upsert' : ruleFor(table) === 'added-only' ? 'insert' : 'upsert', id, row);
    await this.afterWrite();
    return { ...row, [PENDING]: true };
  }

  /** Removes a row on the device and queues the removal (a removal sent twice is harmless). */
  async remove(table: string, id: string) {
    if (!canSend(table)) throw new Error(`${table} is decided by the server; the app never writes it.`);
    await this.store.deleteRow(table, id);
    await this.outbox.add(table, 'delete', id);
    await this.afterWrite();
  }

  private async afterWrite() {
    await this.countOutbox();
    if (this.started && this.status.online) void this.sync();
  }

  // ---- reads ----------------------------------------------------------------------------------------------

  rows(table: string) {
    return this.store.listRows(table);
  }

  row(table: string, id: string) {
    return this.store.getRow(table, id);
  }

  /** True while the row has changes the server has not confirmed ("Sending"). */
  async isPending(table: string, id: string) {
    return (await this.outbox.pendingFor(table, id)) > 0;
  }

  // ---- sending and pulling --------------------------------------------------------------------------------

  /** Sends what is due now. Safe to call any time; calls made while a send runs join it. */
  async sync(): Promise<FlushResult> {
    this.setStatus({ syncing: true });
    let result: FlushResult;
    try {
      result = await this.outbox.flush(this.transport);
    } finally {
      this.setStatus({ syncing: false });
    }
    for (const change of result.sent) {
      if (await this.isPending(change.table, change.rowId)) continue;
      const local = await this.store.getRow(change.table, change.rowId);
      if (!local) continue;
      const clean = { ...local };
      delete clean[PENDING];
      await this.store.putRow(change.table, clean);
    }
    const lastFail = result.retrying[0] ?? result.stuck[0];
    this.setStatus({ lastError: lastFail?.lastError ?? (result.sent.length ? undefined : this.status.lastError) });
    await this.countOutbox();
    await this.schedule();
    return result;
  }

  /** Sets a timer for the next retry, if anything waits and the engine is running. */
  private async schedule() {
    if (this.timer !== null) this.timers.clearTimeout(this.timer);
    this.timer = null;
    if (!this.started || !this.status.online) return;
    const next = await this.outbox.nextTry();
    if (next === undefined) return;
    this.timer = this.timers.setTimeout(() => {
      this.timer = null;
      void this.sync();
    }, Math.max(0, next - this.now()));
  }

  /**
   * Brings down the server's rows of one table changed since the last pull and merges them into the device copy
   * (server facts always win; added-only rows are kept once; other rows newest change wins).
   */
  async pull(table: string): Promise<{ ok: boolean; merged: number; error?: string }> {
    const key = `pulled:${table}`;
    const since = (await this.store.getMeta(key)) ?? '';
    const answer = await this.transport.pull(table, since);
    if (!answer.ok) return { ok: false, merged: 0, error: answer.error };
    let newest = since;
    for (const server of answer.rows) {
      const local = await this.store.getRow(table, server.id);
      const pending = await this.isPending(table, server.id);
      const kept = merge(table, local, server, pending);
      if (!pending) delete kept[PENDING];
      await this.store.putRow(table, kept);
      const stamp = server[shapeOf(table).stamp];
      if (typeof stamp === 'string' && stamp > newest) newest = stamp;
    }
    if (newest !== since) await this.store.setMeta(key, newest);
    return { ok: true, merged: answer.rows.length };
  }

  /** Sign out: forget this person's rows and outbox on the device. */
  async clear() {
    this.stop();
    await this.store.clear();
    await this.countOutbox();
  }
}
