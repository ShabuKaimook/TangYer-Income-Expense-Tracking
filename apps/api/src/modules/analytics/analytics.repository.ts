import { and, desc, eq, gte, lt, sql } from "drizzle-orm";
import type { Database } from "@/db/database";
import { startOfDay } from "@/lib/date";

/** `from` is included, `to` is not. Both are Bangkok days. */
export type DayRange = { from: string; to: string };

export const createAnalyticsRepository = ({ db, tables, dayOf }: Database) => {
  const { categories, transactions } = tables;

  const { type, amountSatang, feeSatang } = transactions;

  const income = sql<number>`sum(case ${type} when 'income' then ${amountSatang} else 0 end)`.mapWith(Number);

  /** Fees are money the user paid, also on transfers and on income. */
  const expense = sql<number>`sum(case ${type} when 'expense' then ${amountSatang} else 0 end + ${feeSatang})`.mapWith(
    Number,
  );

  const categoryAmount =
    sql<number>`sum(${amountSatang} + case ${type} when 'expense' then ${feeSatang} else 0 end)`.mapWith(Number);

  const inRange = (userId: string, { from, to }: DayRange) =>
    and(
      eq(transactions.userId, userId),
      gte(transactions.slipDate, startOfDay(from)),
      lt(transactions.slipDate, startOfDay(to)),
    );

  /** Days without transactions are left out. */
  const totalsByDay = (userId: string, range: DayRange) => {
    const day = dayOf(transactions.slipDate);
    return db
      .select({ day, incomeSatang: income, expenseSatang: expense })
      .from(transactions)
      .where(inRange(userId, range))
      .groupBy(day);
  };

  /** Highest first, income and expense together. */
  const totalsByCategory = (userId: string, range: DayRange) =>
    db
      .select({
        category: {
          id: categories.id,
          kind: categories.kind,
          name: categories.name,
          icon: categories.icon,
          color: categories.color,
        },
        amountSatang: categoryAmount,
      })
      .from(transactions)
      .innerJoin(categories, eq(categories.id, transactions.categoryId))
      .where(inRange(userId, range))
      .groupBy(categories.id)
      .orderBy(desc(categoryAmount), categories.id);

  return { totalsByDay, totalsByCategory };
};

export type AnalyticsRepository = ReturnType<typeof createAnalyticsRepository>;
