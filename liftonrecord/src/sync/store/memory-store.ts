/**
 * A local store kept in memory. Used by the node unit test, and on the web when the browser gives no storage
 * (the static page render during export, or private windows that block it).
 */

import type { Change, LocalStore, Row } from '../types';

const copy = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

export class MemoryStore implements LocalStore {
  private rows = new Map<string, Map<string, Row>>();
  private outbox = new Map<string, Change>();
  private meta = new Map<string, string>();

  private table(name: string) {
    let t = this.rows.get(name);
    if (!t) {
      t = new Map();
      this.rows.set(name, t);
    }
    return t;
  }

  async getRow(table: string, id: string) {
    const row = this.table(table).get(id);
    return row ? copy(row) : undefined;
  }
  async putRow(table: string, row: Row) {
    this.table(table).set(row.id, copy(row));
  }
  async deleteRow(table: string, id: string) {
    this.table(table).delete(id);
  }
  async listRows(table: string) {
    return [...this.table(table).values()].map(copy);
  }
  async outboxAll() {
    return [...this.outbox.values()].map(copy);
  }
  async outboxPut(change: Change) {
    this.outbox.set(change.id, copy(change));
  }
  async outboxDelete(id: string) {
    this.outbox.delete(id);
  }
  async getMeta(key: string) {
    return this.meta.get(key);
  }
  async setMeta(key: string, value: string) {
    this.meta.set(key, value);
  }
  async clear() {
    this.rows.clear();
    this.outbox.clear();
    this.meta.clear();
  }
}
