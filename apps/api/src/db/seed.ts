import { eq } from "drizzle-orm";
import { createDb, type Db } from "@/db/client";
import { categories, users } from "@/db/schema";
import { env } from "@/lib/env";
import { FAKE_USER_ID } from "@/lib/fake-auth";
import { defaultCategories } from "@/modules/categories/default-categories";

/** Safe to run again: it only adds what is missing. */
export const seedDb = async (db: Db) => {
  await db.insert(users).values({ id: FAKE_USER_ID, name: "Dev", email: "dev@example.com" }).onConflictDoNothing();
  if ((await db.$count(categories, eq(categories.userId, FAKE_USER_ID))) === 0)
    await db.insert(categories).values(defaultCategories.map((category) => ({ ...category, userId: FAKE_USER_ID })));
};

if (import.meta.main) {
  if (env.isProduction) throw new Error("The seed is only for development");
  await seedDb(createDb(env.databaseUrl, env.databaseAuthToken));
  console.log("Seeded the development user");
}
