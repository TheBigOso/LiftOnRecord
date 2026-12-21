/**
 * A local store on top of a simple text key-value storage: the browser's localStorage on the web
 * (the web fallback for expo-sqlite, GYM-18.6). Each table is one key holding its rows; the outbox and the
 * meta values are one key each. Small amounts only: a day's logs, picks and settings, not the catalog.
 */

import type { Change, LocalStore, Row } from '../types';

export type TextStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

const PREFIX = 'gymbro.sync.';

export class KeyValueStore implements LocalStore {
  private prefix: string;

  /**
   * `area` keeps a second store's keys apart from the sync engine's (GYM-315 passes 'save'): the keys then read
   * `gymbro.save.` instead of `gymbro.sync.`, and clear() on one cannot empty the other. No area is the sync
   * engine's own keys, exactly as before.
   */
  constructor(
    private storage: TextStorage,
    area?: string
  ) {
    this.prefix = area ? `gymbro.${area}.` : PREFIX;
  }

  private read<T>(key: string, empty: T): T {
    try {
      const text = this.storage.getItem(this.prefix + key);
      return text ? (JSON.parse(text) as T) : empty;
    } catch {
      return empty;
    }
  }

  private write(key: string, value: unknown) {
    this.storage.setItem(this.prefix + key, JSON.stringify(value));
    const known = this.read<string[]>('keys', []);
    if (!known.includes(key)) this.storage.setItem(this.prefix + 'keys', JSON.stringify([...known, key]));
  }

  private rows(table: string) {
    return this.read<Record<string, Row>>(`rows.${table}`, {});
  }

  async getRow(table: string, id: string) {
    return this.rows(table)[id];
  }
  async putRow(table: string, row: Row) {
    this.write(`rows.${table}`, { ...this.rows(table), [row.id]: row });
  }
  async deleteRow(table: string, id: string) {
    const all = this.rows(table);
    delete all[id];
    this.write(`rows.${table}`, all);
  }
  async listRows(table: string) {
    return Object.values(this.rows(table));
  }
  async outboxAll() {
    return Object.values(this.read<Record<string, Change>>('outbox', {}));
  }
  async outboxPut(change: Change) {
    this.write('outbox', { ...this.read<Record<string, Change>>('outbox', {}), [change.id]: change });
  }
  async outboxDelete(id: string) {
    const all = this.read<Record<string, Change>>('outbox', {});
    delete all[id];
    this.write('outbox', all);
  }
  async getMeta(key: string) {
    return this.read<Record<string, string>>('meta', {})[key];
  }
  async setMeta(key: string, value: string) {
    this.write('meta', { ...this.read<Record<string, string>>('meta', {}), [key]: value });
  }
  async clear() {
    for (const key of this.read<string[]>('keys', [])) this.storage.removeItem(this.prefix + key);
    this.storage.removeItem(this.prefix + 'keys');
  }
}
