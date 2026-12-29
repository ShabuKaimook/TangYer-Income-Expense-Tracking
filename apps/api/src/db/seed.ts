import { createDb, type Db } from "@/db/client";
import { users } from "@/db/schema";
import { env } from "@/lib/env";
import { FAKE_USER_ID } from "@/lib/fake-auth";

/** Safe to run again: it only adds what is missing. */
export const seedDb = async (db: Db) => {
  await db.insert(users).values({ id: FAKE_USER_ID, name: "Dev", email: "dev@example.com" }).onConflictDoNothing();
};

if (import.meta.main) {
  if (env.isProduction) throw new Error("The seed is only for development");
  await seedDb(createDb(env.databaseUrl, env.databaseAuthToken));
  console.log("Seeded the development user");
}
