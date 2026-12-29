import { and, asc, eq, isNull } from "drizzle-orm";
import type { Db } from "@/db/client";
import { accounts } from "@/db/schema";

export type AccountValues = Pick<typeof accounts.$inferInsert, "bank" | "accountMasked" | "accountName">;

const columns = {
  id: accounts.id,
  bank: accounts.bank,
  accountMasked: accounts.accountMasked,
  accountName: accounts.accountName,
};

export const createAccountsRepository = (db: Db) => {
  const active = (userId: string, id?: string) =>
    and(eq(accounts.userId, userId), isNull(accounts.deletedAt), id === undefined ? undefined : eq(accounts.id, id));

  const list = (userId: string) =>
    db.select(columns).from(accounts).where(active(userId)).orderBy(asc(accounts.createdAt), asc(accounts.id));

  const find = (userId: string, id: string) => db.select(columns).from(accounts).where(active(userId, id)).get();

  const create = (userId: string, values: AccountValues) =>
    db
      .insert(accounts)
      .values({ ...values, userId })
      .returning(columns)
      .get();

  const update = (userId: string, id: string, values: AccountValues) =>
    db.update(accounts).set(values).where(active(userId, id)).returning(columns).get();

  const remove = (userId: string, id: string) =>
    db.update(accounts).set({ deletedAt: new Date() }).where(active(userId, id)).returning({ id: accounts.id }).get();

  return { list, find, create, update, remove };
};

export type AccountsRepository = ReturnType<typeof createAccountsRepository>;
