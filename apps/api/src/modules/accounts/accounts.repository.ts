import { and, asc, eq, isNull } from "drizzle-orm";
import { first } from "@/db/first";
import type { Database } from "@/db/database";

export type AccountValues = { bank: string; accountMasked: string; accountName: string };

export const createAccountsRepository = ({ db, tables }: Database) => {
  const { accounts } = tables;

  const columns = {
    id: accounts.id,
    bank: accounts.bank,
    accountMasked: accounts.accountMasked,
    accountName: accounts.accountName,
  };

  const active = (userId: string, id?: string) =>
    and(eq(accounts.userId, userId), isNull(accounts.deletedAt), id === undefined ? undefined : eq(accounts.id, id));

  const list = (userId: string) =>
    db.select(columns).from(accounts).where(active(userId)).orderBy(asc(accounts.createdAt), asc(accounts.id));

  const find = (userId: string, id: string) => first(db.select(columns).from(accounts).where(active(userId, id)));

  const create = (userId: string, values: AccountValues) =>
    first(
      db
        .insert(accounts)
        .values({ ...values, userId, createdAt: new Date() })
        .returning(columns),
    );

  const update = (userId: string, id: string, values: AccountValues) =>
    first(db.update(accounts).set(values).where(active(userId, id)).returning(columns));

  const remove = (userId: string, id: string) =>
    first(db.update(accounts).set({ deletedAt: new Date() }).where(active(userId, id)).returning({ id: accounts.id }));

  return { list, find, create, update, remove };
};

export type AccountsRepository = ReturnType<typeof createAccountsRepository>;
