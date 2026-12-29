import { and, desc, eq, gte, inArray, lt, lte, or, type SQL, sql } from "drizzle-orm";
import type { Db } from "@/db/client";
import { accounts, categories, slips, transactions } from "@/db/schema";
import { dayKey, dayOf, shiftDay, shiftMonth, startOfDay, startOfMonth } from "@/lib/date";

export type TransactionType = "expense" | "income" | "transfer";

export type TransactionFilters = {
  /** `2026-12` */
  month?: string;
  categoryIds?: string[];
  /** Compare the amount without its sign. */
  minSatang?: number;
  maxSatang?: number;
};

/** The place in the list after one row. It still works when that row was edited or deleted. */
export type Position = { slipDate: Date; id: string };

export type TransactionValues = {
  type: TransactionType;
  amountSatang: number;
  feeSatang?: number;
  categoryId: string | null;
  accountId: string | null;
  name: string;
  note: string | null;
  slipDate: Date;
};

const columns = {
  id: transactions.id,
  type: transactions.type,
  amountSatang: transactions.amountSatang,
  feeSatang: transactions.feeSatang,
  category: {
    id: categories.id,
    kind: categories.kind,
    name: categories.name,
    icon: categories.icon,
    color: categories.color,
  },
  accountId: transactions.accountId,
  bank: accounts.bank,
  name: transactions.counterparty,
  note: transactions.memo,
  slipDate: transactions.slipDate,
  slipId: transactions.slipId,
  createdAt: transactions.createdAt,
};

/** Fees are money the user paid, so they always lower the net, also on transfers. */
const net = sql<number>`sum(case ${transactions.type}
  when 'income' then ${transactions.amountSatang}
  when 'expense' then -${transactions.amountSatang}
  else 0 end - ${transactions.feeSatang})`;

const toRow = ({ name, note, ...values }: TransactionValues) => ({ ...values, counterparty: name, memo: note });

export const createTransactionsRepository = (db: Db) => {
  const mine = (userId: string, id: string) => and(eq(transactions.userId, userId), eq(transactions.id, id));

  const markDone = (userId: string, slipId: string) =>
    db
      .update(slips)
      .set({ status: "done" })
      .where(and(eq(slips.userId, userId), eq(slips.id, slipId)));

  const matches = (userId: string, { month, categoryIds, minSatang, maxSatang }: TransactionFilters) =>
    and(
      eq(transactions.userId, userId),
      month === undefined ? undefined : gte(transactions.slipDate, startOfMonth(month)),
      month === undefined ? undefined : lt(transactions.slipDate, startOfMonth(shiftMonth(month, 1))),
      categoryIds?.length ? inArray(transactions.categoryId, categoryIds) : undefined,
      minSatang === undefined ? undefined : gte(transactions.amountSatang, minSatang),
      maxSatang === undefined ? undefined : lte(transactions.amountSatang, maxSatang),
    );

  const select = (where: SQL | undefined) =>
    db
      .select(columns)
      .from(transactions)
      .leftJoin(categories, eq(categories.id, transactions.categoryId))
      .leftJoin(accounts, eq(accounts.id, transactions.accountId))
      .where(where);

  /** Newest first. */
  const page = (userId: string, filters: TransactionFilters, after: Position | null, limit: number) =>
    select(
      and(
        matches(userId, filters),
        after
          ? or(
              lt(transactions.slipDate, after.slipDate),
              and(eq(transactions.slipDate, after.slipDate), lt(transactions.id, after.id)),
            )
          : undefined,
      ),
    )
      .orderBy(desc(transactions.slipDate), desc(transactions.id))
      .limit(limit);

  const count = (userId: string, filters: TransactionFilters) => db.$count(transactions, matches(userId, filters));

  /** Net of each whole day from one row's day to another's, both included. */
  const dayNets = (userId: string, filters: TransactionFilters, from: Date, to: Date) => {
    const day = dayOf(transactions.slipDate);
    return db
      .select({ day, netSatang: net })
      .from(transactions)
      .where(
        and(
          matches(userId, filters),
          gte(transactions.slipDate, startOfDay(dayKey(from))),
          lt(transactions.slipDate, startOfDay(shiftDay(dayKey(to), 1))),
        ),
      )
      .groupBy(day);
  };

  const find = (userId: string, id: string) => select(mine(userId, id)).get();

  /** With a slip, that slip is done in the same step, so it is never left in review by a failure. */
  const create = async (userId: string, values: TransactionValues, slipId: string | null = null) => {
    const id = crypto.randomUUID();
    const insert = db.insert(transactions).values({ ...toRow(values), id, userId, slipId });
    if (slipId === null) await insert;
    else await db.batch([insert, markDone(userId, slipId)]);
    return id;
  };

  const setSlip = async (userId: string, id: string, slipId: string) => {
    await db.batch([
      db.update(transactions).set({ slipId, updatedAt: new Date() }).where(mine(userId, id)),
      markDone(userId, slipId),
    ]);
  };

  const update = async (userId: string, id: string, values: TransactionValues) => {
    await db
      .update(transactions)
      .set({ ...toRow(values), updatedAt: new Date() })
      .where(mine(userId, id));
  };

  const remove = (userId: string, id: string) =>
    db.delete(transactions).where(mine(userId, id)).returning({ slipId: transactions.slipId }).get();

  return { page, count, dayNets, find, create, setSlip, update, remove };
};

export type TransactionsRepository = ReturnType<typeof createTransactionsRepository>;
