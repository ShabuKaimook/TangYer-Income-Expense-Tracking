import { and, asc, eq, sql } from "drizzle-orm";
import type { Db } from "@/db/client";
import { categories } from "@/db/schema";

export type CategoryKind = "expense" | "income";
export type CategoryValues = { kind: CategoryKind; name: string; icon: string; color: string };

const columns = {
  id: categories.id,
  kind: categories.kind,
  name: categories.name,
  icon: categories.icon,
  color: categories.color,
};

export const createCategoriesRepository = (db: Db) => {
  const mine = (userId: string, id: string) => and(eq(categories.userId, userId), eq(categories.id, id));

  const list = (userId: string) =>
    // rowid is the order they were added in, also for the defaults that share one time.
    db
      .select(columns)
      .from(categories)
      .where(eq(categories.userId, userId))
      .orderBy(asc(sql`rowid`));

  const find = (userId: string, id: string) => db.select(columns).from(categories).where(mine(userId, id)).get();

  const create = (userId: string, values: CategoryValues) =>
    db
      .insert(categories)
      .values({ ...values, userId })
      .returning(columns)
      .get();

  const update = (userId: string, id: string, values: Omit<CategoryValues, "kind">) =>
    db.update(categories).set(values).where(mine(userId, id)).returning(columns).get();

  return { list, find, create, update };
};

export type CategoriesRepository = ReturnType<typeof createCategoriesRepository>;
