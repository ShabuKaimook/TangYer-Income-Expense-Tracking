import { Elysia } from "elysia";
import { env } from "@/lib/env";
import { AppError } from "@/lib/errors";

export const FAKE_USER_ID = "00000000-0000-4000-8000-000000000001";

/**
 * TEMPORARY. Everyone is the development user, or the one named in the `x-user-id` header.
 * Real sessions and tokens replace this file. Routers only read `userId`, so nothing else has to change.
 */
export const createFakeAuth = (userExists: (id: string) => Promise<boolean>) => {
  if (env.isProduction) throw new Error("Fake auth must never run in production");
  return new Elysia({ name: "auth" }).derive({ as: "scoped" }, async ({ headers }) => {
    const userId = headers["x-user-id"] ?? FAKE_USER_ID;
    if (!(await userExists(userId))) throw new AppError("unauthorized", "Unknown user. Run `bun run db:seed` first.");
    return { userId };
  });
};

export type Auth = ReturnType<typeof createFakeAuth>;
