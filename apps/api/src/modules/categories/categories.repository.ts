import { and, asc, eq } from "drizzle-orm";
import { first } from "@/db/first";
import type { Database } from "@/db/database";

export type CategoryKind = "expense" | "income";
export type CategoryValues = { kind: CategoryKind; name: string; icon: string; color: string };

export const createCategoriesRepository = ({ db, tables }: Database) => {
  const { categories } = tables;

  const columns = {
    id: categories.id,
    kind: categories.kind,
    name: categories.name,
    icon: categories.icon,
    color: categories.color,
  };

  const mine = (userId: string, id: string) => and(eq(categories.userId, userId), eq(categories.id, id));

  const list = (userId: string) =>
    db
      .select(columns)
      .from(categories)
      .where(eq(categories.userId, userId))
      .orderBy(asc(categories.createdAt), asc(categories.id));

  const find = (userId: string, id: string) => first(db.select(columns).from(categories).where(mine(userId, id)));

  const create = (userId: string, values: CategoryValues) =>
    first(
      db
        .insert(categories)
        .values({ ...values, userId, createdAt: new Date() })
        .returning(columns),
    );

  const update = (userId: string, id: string, values: Omit<CategoryValues, "kind">) =>
    first(db.update(categories).set(values).where(mine(userId, id)).returning(columns));

  return { list, find, create, update };
};

export type CategoriesRepository = ReturnType<typeof createCategoriesRepository>;
