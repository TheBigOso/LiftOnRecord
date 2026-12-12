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
  constructor(private storage: TextStorage) {}

  private read<T>(key: string, empty: T): T {
    try {
      const text = this.storage.getItem(PREFIX + key);
      // Saved text that reads as nothing ("null") is the same as no text.
      return text ? ((JSON.parse(text) as T | null) ?? empty) : empty;
    } catch {
      return empty;
    }
  }

  private write(key: string, value: unknown) {
    this.storage.setItem(PREFIX + key, JSON.stringify(value));
    const found = this.read<unknown>('keys', []);
    const known = Array.isArray(found) ? (found as string[]) : [];
    if (!known.includes(key)) this.storage.setItem(PREFIX + 'keys', JSON.stringify([...known, key]));
  }

  private rows(table: string) {
    // Saved text that is valid JSON but not a table of rows (damaged, or written by something else) reads as an
    // empty table, the same as text that is not JSON at all (GYM-257).
    const found = this.read<unknown>(`rows.${table}`, {});
    if (typeof found !== 'object' || found === null || Array.isArray(found)) return {};
    const rows: Record<string, Row> = {};
    for (const [id, row] of Object.entries(found)) {
      if (typeof row === 'object' && row !== null && !Array.isArray(row)) rows[id] = row as Row;
    }
    return rows;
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
    const found = this.read<unknown>('keys', []);
    for (const key of Array.isArray(found) ? (found as string[]) : []) this.storage.removeItem(PREFIX + key);
    this.storage.removeItem(PREFIX + 'keys');
  }
}
