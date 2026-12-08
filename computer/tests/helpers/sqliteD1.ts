import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

/**
 * Minimal D1Database shim backed by real in-memory SQLite (`node:sqlite`)
 * running the exact `migrations/0001_init.sql` schema.
 */
export function createTestD1(): { db: D1Database; sqlite: DatabaseSync } {
  const sqlite = new DatabaseSync(':memory:');
  const migrationsDir = path.resolve(process.cwd(), 'migrations');
  const migrationFiles = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();
  for (const file of migrationFiles) {
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');
    sqlite.exec(sql);
  }

  const makeStmt = (query: string, params: unknown[] = []) => ({
    bind(...args: unknown[]) {
      return makeStmt(query, args);
    },
    async first<T = Record<string, unknown>>(): Promise<T | null> {
      const stmt = sqlite.prepare(query);
      const row = stmt.get(...(params as any[]));
      return (row ?? null) as T | null;
    },
    async run() {
      const stmt = sqlite.prepare(query);
      const res = stmt.run(...(params as any[]));
      return {
        success: true,
        meta: {
          changes: Number(res.changes),
          last_row_id: Number(res.lastInsertRowid),
        },
        results: [],
      };
    },
    async all<T = Record<string, unknown>>() {
      const stmt = sqlite.prepare(query);
      const rows = stmt.all(...(params as any[]));
      return {
        success: true,
        meta: { changes: 0 },
        results: rows as T[],
      };
    },
  });

  const db = {
    prepare(query: string) {
      return makeStmt(query);
    },
  } as unknown as D1Database;

  return { db, sqlite };
}
