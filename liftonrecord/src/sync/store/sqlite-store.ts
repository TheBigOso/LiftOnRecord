/**
 * The local store on phones: one expo-sqlite database file, gymbro-sync.db (GYM-18.6).
 * Rows are kept as JSON by table and id, so a new server table needs no change here. The outbox and the meta
 * values (like "pulled up to") have their own tables. It survives closing the app and restarting the phone.
 */

import type { SQLiteDatabase } from 'expo-sqlite';

import type { Change, LocalStore, Row } from '../types';

const SCHEMA = `
PRAGMA journal_mode = WAL;
CREATE TABLE IF NOT EXISTS rows (tbl TEXT NOT NULL, id TEXT NOT NULL, body TEXT NOT NULL, PRIMARY KEY (tbl, id));
CREATE TABLE IF NOT EXISTS outbox (id TEXT PRIMARY KEY NOT NULL, made_at INTEGER NOT NULL, body TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);
`;

export class SqliteStore implements LocalStore {
  private ready: Promise<SQLiteDatabase>;

  constructor(open: () => Promise<SQLiteDatabase>) {
    this.ready = open().then(async (db) => {
      await db.execAsync(SCHEMA);
      return db;
    });
  }

  async getRow(table: string, id: string) {
    const db = await this.ready;
    const found = await db.getFirstAsync<{ body: string }>('SELECT body FROM rows WHERE tbl = ? AND id = ?', table, id);
    return found ? (JSON.parse(found.body) as Row) : undefined;
  }
  async putRow(table: string, row: Row) {
    const db = await this.ready;
    await db.runAsync('INSERT OR REPLACE INTO rows (tbl, id, body) VALUES (?, ?, ?)', table, row.id, JSON.stringify(row));
  }
  async deleteRow(table: string, id: string) {
    const db = await this.ready;
    await db.runAsync('DELETE FROM rows WHERE tbl = ? AND id = ?', table, id);
  }
  async listRows(table: string) {
    const db = await this.ready;
    const all = await db.getAllAsync<{ body: string }>('SELECT body FROM rows WHERE tbl = ?', table);
    return all.map((r) => JSON.parse(r.body) as Row);
  }
  async outboxAll() {
    const db = await this.ready;
    const all = await db.getAllAsync<{ body: string }>('SELECT body FROM outbox ORDER BY made_at, id');
    return all.map((r) => JSON.parse(r.body) as Change);
  }
  async outboxPut(change: Change) {
    const db = await this.ready;
    await db.runAsync(
      'INSERT OR REPLACE INTO outbox (id, made_at, body) VALUES (?, ?, ?)',
      change.id,
      change.madeAt,
      JSON.stringify(change)
    );
  }
  async outboxDelete(id: string) {
    const db = await this.ready;
    await db.runAsync('DELETE FROM outbox WHERE id = ?', id);
  }
  async getMeta(key: string) {
    const db = await this.ready;
    const found = await db.getFirstAsync<{ value: string }>('SELECT value FROM meta WHERE key = ?', key);
    return found?.value;
  }
  async setMeta(key: string, value: string) {
    const db = await this.ready;
    await db.runAsync('INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)', key, value);
  }
  async clear() {
    const db = await this.ready;
    await db.execAsync('DELETE FROM rows; DELETE FROM outbox; DELETE FROM meta;');
  }
}
