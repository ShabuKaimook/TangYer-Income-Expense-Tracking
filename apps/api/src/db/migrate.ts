import { fileURLToPath } from "node:url";
import { migrate } from "drizzle-orm/libsql/migrator";
import { createDb, type Db } from "@/db/client";
import { env } from "@/lib/env";

export const migrateDb = (db: Db) => migrate(db, { migrationsFolder: fileURLToPath(new URL("./migrations", import.meta.url)) });

if (import.meta.main) {
  await migrateDb(createDb(env.databaseUrl, env.databaseAuthToken));
  console.log("Database is up to date");
}
