import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "@/db/schema";

export const createDb = (url: string, authToken?: string) => {
  if (url.startsWith("file:")) mkdirSync(dirname(url.slice("file:".length)), { recursive: true });
  return drizzle(createClient({ url, authToken }), { schema, casing: "snake_case" });
};

export type Db = ReturnType<typeof createDb>;
