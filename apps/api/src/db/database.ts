import type { SQL } from "drizzle-orm";
import type { BatchItem } from "drizzle-orm/batch";
import type { LibSQLDatabase } from "drizzle-orm/libsql";
import type { SQLiteColumn } from "drizzle-orm/sqlite-core";
import type * as tables from "@/db/sqlite/schema";

export type Db = Omit<LibSQLDatabase, "batch" | "transaction" | "run" | "all" | "get" | "values">;
export type Tables = typeof tables;

/**
 * What a repository gets, the same for every database.
 * The types come from SQLite. `postgres/index.ts` checks that its tables hold the same rows.
 */
export type Database = {
  db: Db;
  tables: Tables;
  /** All of them happen, or none. */
  runAll: (queries: (db: Db) => BatchItem<"sqlite">[]) => Promise<void>;
  /** `2026-12-29`, for the day in Bangkok, inside a query. */
  dayOf: (column: SQLiteColumn) => SQL<string>;
  migrate: () => Promise<void>;
  close: () => Promise<void>;
};
