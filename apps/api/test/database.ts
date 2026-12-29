import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import type { Database } from "@/db/database";
import { fromPostgres, migrationsFolder } from "@/db/postgres";
import { openSqlite } from "@/db/sqlite";
import { testEnv } from "./env";

/** PGlite is a real Postgres inside this process, so nothing has to be installed. */
const openPglite = (): Database => {
  const client = new PGlite();
  const db = drizzle(client, { casing: "snake_case" });
  return fromPostgres(db, { migrate: () => migrate(db, { migrationsFolder }), close: () => client.close() });
};

export const openTestDatabase = (folder: string) =>
  testEnv.usePostgres ? openPglite() : openSqlite(`file:${join(folder, "test.db")}`);
