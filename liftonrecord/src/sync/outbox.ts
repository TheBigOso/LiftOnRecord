/**
 * The outbox: changes made on the device that the server has not confirmed yet (GYM-18.6, 08.3, 63.3).
 * It is kept in the local store, so it survives closing the app. Sending is safe to repeat: every row keeps the
 * id it was given on the device, added-only rows are inserted with "ignore if that id is already there", and
 * a change is only removed from the outbox after the server says yes. A change the server never confirmed is
 * sent again later; one it confirmed is never sent again.
 */

import { waitAfter } from './backoff';
import { newId } from './ids';
import { canSend, forServer, ruleFor } from './rules';
import type { Change, LocalStore, Row, Transport } from './types';

export type FlushResult = {
  sent: Change[];
  /** Changes that failed for now and wait for their next try. */
  retrying: Change[];
  /** Changes the server refused for good. */
  stuck: Change[];
};

function sameChange(a: Change, b: Change): boolean {
  return a.kind === b.kind && JSON.stringify(a.row ?? null) === JSON.stringify(b.row ?? null);
}

export class Outbox {
  private inFlight = new Set<string>();
  private running: Promise<FlushResult> | null = null;
  /** The one extra send that calls made during a running send wait for (see flush). */
  private again: Promise<FlushResult> | null = null;

  constructor(
    private store: LocalStore,
    private now: () => number = Date.now,
    private spread: () => number = Math.random
  ) {}

  async all(): Promise<Change[]> {
    const list = await this.store.outboxAll();
    return list.sort((a, b) => a.madeAt - b.madeAt || (a.id < b.id ? -1 : 1));
  }

  /**
   * Adds a change. Changes to the same row that are still waiting are folded together, so the server gets one
   * send for the newest state instead of every keystroke. A change already being sent is never folded into.
   */
  async add(table: string, kind: Change['kind'], rowId: string, row?: Row): Promise<Change> {
    if (!canSend(table)) throw new Error(`${table} is decided by the server; the app never sends it.`);
    const waiting = (await this.all()).filter(
      (c) => c.table === table && c.rowId === rowId && c.state === 'waiting' && !this.inFlight.has(c.id)
    );
    const body = row ? forServer(row, table) : undefined;
    const last = waiting[waiting.length - 1];
    if (last) {
      let folded: Change;
      if (kind === 'delete') {
        folded = { ...last, kind: 'delete', row: undefined };
      } else if (ruleFor(table) === 'added-only' && last.kind !== 'delete') {
        // The same added row again: one copy is enough.
        return last;
      } else {
        folded = { ...last, kind: last.kind === 'delete' ? 'upsert' : last.kind, row: { ...(last.row ?? {}), ...body } as Row };
      }
      // A new edit is tried at once, like a new change, even when the older one was waiting out a retry time after
      // a failed send; if it fails again the wait grows from the attempts so far. (Folded into a waiting change, a
      // Finish waited for the old retry time, so Home read its history before the Finish was sent; GYM-222.)
      folded = { ...folded, nextTryAt: 0 };
      await this.store.outboxPut(folded);
      return folded;
    }
    const change: Change = {
      id: newId(),
      table,
      rowId,
      kind,
      row: body,
      madeAt: this.now(),
      attempts: 0,
      nextTryAt: 0,
      state: 'waiting',
    };
    await this.store.outboxPut(change);
    return change;
  }

  /** Waiting changes for one row (the screen shows "Sending" while there are any). */
  async pendingFor(table: string, rowId: string): Promise<number> {
    return (await this.all()).filter((c) => c.table === table && c.rowId === rowId).length;
  }

  /** The earliest time a waiting change may be tried again, or undefined when nothing waits. */
  async nextTry(): Promise<number | undefined> {
    const times = (await this.all()).filter((c) => c.state === 'waiting').map((c) => c.nextTryAt);
    return times.length ? Math.min(...times) : undefined;
  }

  /**
   * Sends every change that is due, oldest first. Only one send runs at a time. A call made while one runs waits
   * for it and then sends once more, so a change queued meanwhile has been tried when the call returns. (Joining
   * the running send was not enough: it had already listed what to send, so Finish followed by "sync, then read
   * the history" read the history before the Finish was sent; found by the switch-on end to end run, GYM-222.)
   * Calls that arrive during the same running send share that one extra send.
   */
  flush(transport: Transport): Promise<FlushResult> {
    if (this.running) {
      if (!this.again) {
        // Also after a failed send (a storage error), or the stale promise would answer every later join.
        const settled = this.running.then(
          () => undefined,
          () => undefined
        );
        this.again = settled.then(() => {
          this.again = null;
          return this.flush(transport);
        });
      }
      return this.again;
    }
    this.running = this.run(transport).finally(() => {
      this.running = null;
    });
    return this.running;
  }

  private async run(transport: Transport): Promise<FlushResult> {
    const result: FlushResult = { sent: [], retrying: [], stuck: [] };
    const due = (await this.all()).filter((c) => c.state === 'waiting' && c.nextTryAt <= this.now());
    for (const queued of due) {
      // Re-read: the change may have been folded with a newer edit since the list was taken.
      const change = (await this.store.outboxAll()).find((c) => c.id === queued.id);
      if (!change) continue;
      this.inFlight.add(change.id);
      let answer;
      try {
        answer = await transport.send(change);
      } catch (error) {
        answer = { ok: false as const, retry: true as const, error: String(error) };
      } finally {
        this.inFlight.delete(change.id);
      }
      if (answer.ok) {
        // A newer edit may have been folded in while this was on its way: then keep it and send that too.
        const stored = (await this.store.outboxAll()).find((c) => c.id === change.id);
        if (stored && !sameChange(stored, change)) {
          await this.store.outboxPut({ ...stored, attempts: 0, nextTryAt: 0 });
        } else {
          await this.store.outboxDelete(change.id);
        }
        result.sent.push(change);
        continue;
      }
      const attempts = change.attempts + 1;
      if (answer.retry) {
        const next: Change = {
          ...change,
          attempts,
          nextTryAt: this.now() + waitAfter(attempts, this.spread()),
          lastError: answer.error,
        };
        await this.store.outboxPut(next);
        result.retrying.push(next);
        // Most retries mean no signal or a busy server: stop here and try the rest with it later,
        // which also keeps changes to one row in the order they were made.
        break;
      }
      const stuck: Change = { ...change, attempts, state: 'stuck', lastError: answer.error };
      await this.store.outboxPut(stuck);
      result.stuck.push(stuck);
    }
    return result;
  }
}
