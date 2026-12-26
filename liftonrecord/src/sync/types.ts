/**
 * Shapes shared by the local store, the outbox and the sync engine (GYM-18.6).
 * Pure types: no React Native imports, so the node unit test can load the sync core.
 */

/** One row as the app keeps it. Every row has an id made on the device (see ids.ts). */
export type Row = {
  id: string;
  /** When this row last changed, as an ISO time. Used by the "newest change wins" rule. */
  updated_at?: string;
  [column: string]: unknown;
};

/** What the outbox sends: add a row, change a row, or remove a row. */
export type ChangeKind = 'insert' | 'upsert' | 'delete';

/** One unsent change waiting in the outbox. */
export type Change = {
  /** The change's own id (made on the device). */
  id: string;
  table: string;
  /** The row this change is about. Same id on the device and on the server, so a resend can never add a second copy. */
  rowId: string;
  kind: ChangeKind;
  /** The row to send (absent for delete). */
  row?: Row;
  /** When the change was made on the device (milliseconds). Order of sending follows it. */
  madeAt: number;
  /** How many times sending has failed so far. */
  attempts: number;
  /** Do not try again before this time (milliseconds). 0 means now. */
  nextTryAt: number;
  /** 'waiting' is retried; 'stuck' was refused by the server for good and is kept for the developer panel. */
  state: 'waiting' | 'stuck';
  lastError?: string;
};

/** The answer for one change from the server. */
export type SendResult =
  | { ok: true; row?: Row }
  /** Try again later: no signal, server busy, sign-in being refreshed. */
  | { ok: false; retry: true; error: string }
  /** The server refused the change for good (for example a privacy rule): do not retry. */
  | { ok: false; retry: false; error: string };

/** Talks to the server. The Supabase version is src/server/transport.ts; tests use a fake. */
export interface Transport {
  send(change: Change): Promise<SendResult>;
  /** Rows of a table changed on the server after `since` (ISO time, or '' for all of the signed-in user's rows). */
  pull(table: string, since: string): Promise<{ ok: true; rows: Row[] } | { ok: false; error: string }>;
}

/** The device's own copy of rows and the outbox. sqlite on phones, browser storage on the web, memory in tests. */
export interface LocalStore {
  getRow(table: string, id: string): Promise<Row | undefined>;
  putRow(table: string, row: Row): Promise<void>;
  deleteRow(table: string, id: string): Promise<void>;
  listRows(table: string): Promise<Row[]>;
  outboxAll(): Promise<Change[]>;
  outboxPut(change: Change): Promise<void>;
  outboxDelete(id: string): Promise<void>;
  getMeta(key: string): Promise<string | undefined>;
  setMeta(key: string, value: string): Promise<void>;
  /** Removes everything (sign out). */
  clear(): Promise<void>;
}
