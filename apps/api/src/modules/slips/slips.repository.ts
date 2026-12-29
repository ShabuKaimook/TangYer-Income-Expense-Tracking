import { and, asc, eq } from "drizzle-orm";
import { first } from "@/db/first";
import type { Database, Tables } from "@/db/database";

export type SlipValues = Pick<Tables["slips"]["$inferInsert"], "imageKey" | "imageType" | "imageHash" | "status"> & {
  id: string;
};

export const createSlipsRepository = ({ db, tables }: Database) => {
  const { slips } = tables;

  const mine = (userId: string, id: string) => and(eq(slips.userId, userId), eq(slips.id, id));

  /** Oldest first, so the first one in is the first one fixed. */
  const listToReview = (userId: string) =>
    db
      .select({ id: slips.id, createdAt: slips.createdAt })
      .from(slips)
      .where(and(eq(slips.userId, userId), eq(slips.status, "needs_review")))
      .orderBy(asc(slips.createdAt), asc(slips.id));

  const find = (userId: string, id: string) =>
    first(
      db
        .select({ id: slips.id, status: slips.status, imageKey: slips.imageKey, imageType: slips.imageType })
        .from(slips)
        .where(mine(userId, id)),
    );

  const hasImage = async (userId: string, imageHash: string) =>
    (await db.$count(slips, and(eq(slips.userId, userId), eq(slips.imageHash, imageHash)))) > 0;

  const create = async (userId: string, values: SlipValues) => {
    await db.insert(slips).values({ ...values, userId, createdAt: new Date() });
  };

  const remove = (userId: string, id: string) =>
    first(db.delete(slips).where(mine(userId, id)).returning({ imageKey: slips.imageKey }));

  return { listToReview, find, hasImage, create, remove };
};

export type SlipsRepository = ReturnType<typeof createSlipsRepository>;
