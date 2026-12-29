import type { Database } from "@/db/database";
import { openPostgres } from "@/db/postgres";
import { openSqlite } from "@/db/sqlite";
import { env } from "@/env";

/** Opens the database in `DATABASE_URL`. */
export const openDatabase = (): Database =>
  env.databaseDialect === "postgres"
    ? openPostgres(env.databaseUrl)
    : openSqlite(env.databaseUrl, env.databaseAuthToken);
