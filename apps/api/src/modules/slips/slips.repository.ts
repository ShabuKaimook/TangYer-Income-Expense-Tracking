import { and, asc, eq } from "drizzle-orm";
import type { Db } from "@/db/client";
import { slips } from "@/db/schema";

export type SlipValues = Pick<typeof slips.$inferInsert, "imageKey" | "imageType" | "imageHash" | "status"> & { id: string };

export const createSlipsRepository = (db: Db) => {
  const mine = (userId: string, id: string) => and(eq(slips.userId, userId), eq(slips.id, id));
  return {
    /** Oldest first, so the first one in is the first one fixed. */
    listToReview: (userId: string) =>
      db
        .select({ id: slips.id, createdAt: slips.createdAt })
        .from(slips)
        .where(and(eq(slips.userId, userId), eq(slips.status, "needs_review")))
        .orderBy(asc(slips.createdAt), asc(slips.id)),
    find: (userId: string, id: string) =>
      db
        .select({ id: slips.id, status: slips.status, imageKey: slips.imageKey, imageType: slips.imageType })
        .from(slips)
        .where(mine(userId, id))
        .get(),
    hasImage: async (userId: string, imageHash: string) =>
      (await db.$count(slips, and(eq(slips.userId, userId), eq(slips.imageHash, imageHash)))) > 0,
    create: async (userId: string, values: SlipValues) => {
      await db.insert(slips).values({ ...values, userId });
    },
    remove: (userId: string, id: string) =>
      db.delete(slips).where(mine(userId, id)).returning({ imageKey: slips.imageKey }).get(),
  };
};

export type SlipsRepository = ReturnType<typeof createSlipsRepository>;
