import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@libsql/client";
import { sql } from "drizzle-orm";
import type { BatchItem } from "drizzle-orm/batch";
import { drizzle } from "drizzle-orm/libsql";
import { migrate as runMigrations } from "drizzle-orm/libsql/migrator";
import type { Database } from "@/db/database";
import * as tables from "@/db/sqlite/schema";

const migrationsFolder = fileURLToPath(new URL("./migrations", import.meta.url));

/** A local file, Turso, or your own libSQL server. */
export const openSqlite = (url: string, authToken?: string): Database => {
  if (url.startsWith("file:")) mkdirSync(dirname(url.slice("file:".length)), { recursive: true });
  const client = createClient({ url, authToken });
  const db = drizzle(client, { casing: "snake_case" });

  const runAll: Database["runAll"] = async (queries) => {
    await db.batch(queries(db) as [BatchItem<"sqlite">, ...BatchItem<"sqlite">[]]);
  };

  // Times are stored in milliseconds. Bangkok is always 7 hours (25200 seconds) ahead.
  const dayOf: Database["dayOf"] = (column) => sql<string>`date(${column} / 1000 + 25200, 'unixepoch')`;

  const migrate = () => runMigrations(db, { migrationsFolder });

  const close = async () => client.close();

  return { db, tables, runAll, dayOf, migrate, close };
};
