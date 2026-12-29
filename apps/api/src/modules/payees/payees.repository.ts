import { and, asc, eq } from "drizzle-orm";
import { first } from "@/db/first";
import type { Database } from "@/db/database";

export type PayeeValues = {
  name: string;
  accountMasked: string | null;
  categoryId: string;
};

type PayeeRow = PayeeValues & { kind: "expense" | "income" };

export const createPayeesRepository = ({ db, tables }: Database) => {
  const { categories, payees } = tables;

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

  const mine = (userId: string, id: string) => and(eq(payees.userId, userId), eq(payees.id, id));

  const select = () => db.select(columns).from(payees).innerJoin(categories, eq(categories.id, payees.categoryId));

  const list = (userId: string) => select().where(eq(payees.userId, userId)).orderBy(asc(payees.name), asc(payees.id));

  const find = (userId: string, id: string) => first(select().where(mine(userId, id)));

  const create = async (userId: string, row: PayeeRow) => {
    const id = crypto.randomUUID();
    await db.insert(payees).values({ ...row, id, userId, createdAt: new Date() });
    return id;
  };

  const update = (userId: string, id: string, row: PayeeRow) =>
    first(db.update(payees).set(row).where(mine(userId, id)).returning({ id: payees.id }));

  const remove = (userId: string, id: string) =>
    first(db.delete(payees).where(mine(userId, id)).returning({ id: payees.id }));

  return { list, find, create, update, remove };
};

export type PayeesRepository = ReturnType<typeof createPayeesRepository>;
