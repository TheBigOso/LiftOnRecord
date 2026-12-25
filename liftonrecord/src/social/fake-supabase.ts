/**
 * Test helper only (never imported by the app): a tiny fake of the supabase-js calls the social and leaderboard
 * adapters make. rpc(fn, args) answers from a handler per function; from(table) is a chainable query over plain
 * rows with select, insert, update, delete, eq, is, in and limit. Every call is logged so tests can check what
 * was sent. A handler may throw FakeRaise('code') to act like a Postgres `raise exception 'code'`, and
 * `offline = true` makes every call fail like a dropped signal.
 */

export type Answer = { data: unknown; error: { message: string; code?: string } | null };

export class FakeRaise extends Error {}

type Filter = { kind: 'eq' | 'is' | 'in'; column: string; value: unknown };
type Row = Record<string, unknown>;

export type Call = { kind: 'rpc' | 'select' | 'insert' | 'update' | 'delete'; name: string; args?: unknown; filters?: Filter[] };

export class FakeSupabase {
  tables = new Map<string, Row[]>();
  handlers = new Map<string, (args: Record<string, unknown>) => unknown>();
  calls: Call[] = [];
  offline = false;

  table(name: string): Row[] {
    let rows = this.tables.get(name);
    if (!rows) this.tables.set(name, (rows = []));
    return rows;
  }

  on(fn: string, handler: (args: Record<string, unknown>) => unknown) {
    this.handlers.set(fn, handler);
    return this;
  }

  rpcNames(): string[] {
    return this.calls.filter((call) => call.kind === 'rpc').map((call) => call.name);
  }

  rpc(fn: string, args: Record<string, unknown> = {}): Promise<Answer> {
    this.calls.push({ kind: 'rpc', name: fn, args });
    if (this.offline) return Promise.resolve({ data: null, error: { message: 'TypeError: Failed to fetch' } });
    const handler = this.handlers.get(fn);
    if (!handler) return Promise.resolve({ data: null, error: { message: `no function ${fn}`, code: 'PGRST202' } });
    try {
      return Promise.resolve({ data: handler(args) ?? null, error: null });
    } catch (error) {
      if (error instanceof FakeRaise) return Promise.resolve({ data: null, error: { message: error.message, code: 'P0001' } });
      throw error;
    }
  }

  from(name: string) {
    return new FakeQuery(this, name);
  }
}

class FakeQuery implements PromiseLike<Answer> {
  private op: 'select' | 'insert' | 'update' | 'delete' = 'select';
  private values: Row = {};
  private filters: Filter[] = [];
  private max = Infinity;
  private columns = '*';

  constructor(
    private db: FakeSupabase,
    private name: string,
  ) {}

  select(columns: string) {
    this.columns = columns;
    return this;
  }
  insert(values: Row) {
    this.op = 'insert';
    this.values = values;
    return this;
  }
  update(values: Row) {
    this.op = 'update';
    this.values = values;
    return this;
  }
  delete() {
    this.op = 'delete';
    return this;
  }
  eq(column: string, value: unknown) {
    this.filters.push({ kind: 'eq', column, value });
    return this;
  }
  is(column: string, value: null) {
    this.filters.push({ kind: 'is', column, value });
    return this;
  }
  in(column: string, values: unknown[]) {
    this.filters.push({ kind: 'in', column, value: values });
    return this;
  }
  limit(count: number) {
    this.max = count;
    return this;
  }

  private matches(row: Row) {
    return this.filters.every((f) =>
      f.kind === 'in' ? (f.value as unknown[]).includes(row[f.column]) : f.kind === 'is' ? row[f.column] == null : row[f.column] === f.value
    );
  }

  private run(): Answer {
    this.db.calls.push({ kind: this.op, name: this.name, args: this.op === 'select' ? this.columns : this.values, filters: this.filters });
    if (this.db.offline) return { data: null, error: { message: 'TypeError: Failed to fetch' } };
    const rows = this.db.table(this.name);
    if (this.op === 'insert') {
      rows.push({ ...this.values });
      return { data: null, error: null };
    }
    if (this.op === 'delete') {
      const keep = rows.filter((row) => !this.matches(row));
      this.db.tables.set(this.name, keep);
      return { data: null, error: null };
    }
    if (this.op === 'update') {
      for (const row of rows) if (this.matches(row)) Object.assign(row, this.values);
      return { data: null, error: null };
    }
    return { data: rows.filter((row) => this.matches(row)).slice(0, this.max).map((row) => ({ ...row })), error: null };
  }

  then<A = Answer, B = never>(onDone?: ((value: Answer) => A | PromiseLike<A>) | null, onFail?: ((reason: unknown) => B | PromiseLike<B>) | null): PromiseLike<A | B> {
    return Promise.resolve(this.run()).then(onDone, onFail);
  }
}
