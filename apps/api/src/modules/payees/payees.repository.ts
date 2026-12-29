import { and, asc, eq } from "drizzle-orm";
import type { Db } from "@/db/client";
import { categories, payees } from "@/db/schema";

export type PayeeValues = {
  name: string;
  accountMasked: string | null;
  categoryId: string;
};

type PayeeRow = PayeeValues & { kind: "expense" | "income" };

const columns = {
  id: payees.id,
  name: payees.name,
  accountMasked: payees.accountMasked,
  category: {
    id: categories.id,
    kind: categories.kind,
    name: categories.name,
    icon: categories.icon,
    color: categories.color,
  },
};

export const createPayeesRepository = (db: Db) => {
  const mine = (userId: string, id: string) => and(eq(payees.userId, userId), eq(payees.id, id));

  const select = () => db.select(columns).from(payees).innerJoin(categories, eq(categories.id, payees.categoryId));

  const list = (userId: string) => select().where(eq(payees.userId, userId)).orderBy(asc(payees.name), asc(payees.id));

  const find = (userId: string, id: string) => select().where(mine(userId, id)).get();

  const create = async (userId: string, row: PayeeRow) => {
    const { id } = await db
      .insert(payees)
      .values({ ...row, userId })
      .returning({ id: payees.id })
      .get();
    return id;
  };

  const update = (userId: string, id: string, row: PayeeRow) =>
    db.update(payees).set(row).where(mine(userId, id)).returning({ id: payees.id }).get();

  const remove = (userId: string, id: string) =>
    db.delete(payees).where(mine(userId, id)).returning({ id: payees.id }).get();

  return { list, find, create, update, remove };
};

export type PayeesRepository = ReturnType<typeof createPayeesRepository>;
