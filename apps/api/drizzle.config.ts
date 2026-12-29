import { defineConfig } from "drizzle-kit";
import { env } from "./src/env";

const sqlite = defineConfig({
  dialect: "turso",
  schema: "./src/db/sqlite/schema.ts",
  out: "./src/db/sqlite/migrations",
  casing: "snake_case",
  dbCredentials: { url: env.databaseUrl, authToken: env.databaseAuthToken },
});

const postgres = defineConfig({
  dialect: "postgresql",
  schema: "./src/db/postgres/schema.ts",
  out: "./src/db/postgres/migrations",
  casing: "snake_case",
  dbCredentials: { url: env.databaseUrl },
});

/** `DATABASE_URL` decides which one is used. */
export default env.databaseDialect === "postgres" ? postgres : sqlite;
