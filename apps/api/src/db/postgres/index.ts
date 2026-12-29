import { fileURLToPath } from "node:url";
import { sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate as runMigrations } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import type { Database, Db, Tables } from "@/db/database";
import * as tables from "@/db/postgres/schema";

export const migrationsFolder = fileURLToPath(new URL("./migrations", import.meta.url));

type Rows<Schema> = { [Name in keyof Schema]: Schema[Name] extends { $inferSelect: infer Row } ? Row : never };
type Same<A, B> = [A, B] extends [B, A] ? true : false;
/** Fails the type check when a table was changed for only one database. */
const sameRows: Same<Rows<typeof tables>, Rows<Tables>> = true;

type Connection = Pick<Database, "migrate" | "close">;

/**
 * Lets the repositories use Postgres with the types of SQLite. They only use the parts of Drizzle
 * that work the same in both, and every API test runs on both.
 */
export const fromPostgres = <Kind extends PgQueryResultHKT>(db: PgDatabase<Kind>, connection: Connection): Database => {
  const asDb = (value: unknown) => value as Db;

  const runAll: Database["runAll"] = (queries) =>
    db.transaction(async (transaction) => {
      for (const query of queries(asDb(transaction))) await query;
    });

  const dayOf: Database["dayOf"] = (column) =>
    sql<string>`to_char(${column} at time zone 'Asia/Bangkok', 'YYYY-MM-DD')`;

  return { db: asDb(db), tables: sameRows && (tables as unknown as Tables), runAll, dayOf, ...connection };
};

/** Any Postgres, such as Supabase or Neon. */
export const openPostgres = (url: string): Database => {
  // Poolers such as Supabase's do not support prepared statements.
  const client = postgres(url, { prepare: false, onnotice: () => {} });
  const db = drizzle(client, { casing: "snake_case" });
  return fromPostgres(db, { migrate: () => runMigrations(db, { migrationsFolder }), close: () => client.end() });
};
