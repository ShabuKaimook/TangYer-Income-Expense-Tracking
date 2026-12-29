import { and, desc, eq, gte, lt, sql } from "drizzle-orm";
import type { Db } from "@/db/client";
import { categories, transactions } from "@/db/schema";
import { dayOf, startOfDay } from "@/lib/date";

/** `from` is included, `to` is not. Both are Bangkok days. */
export type DayRange = { from: string; to: string };

const { type, amountSatang, feeSatang } = transactions;

const income = sql<number>`sum(case ${type} when 'income' then ${amountSatang} else 0 end)`;
/** Fees are money the user paid, also on transfers and on income. */
const expense = sql<number>`sum(case ${type} when 'expense' then ${amountSatang} else 0 end + ${feeSatang})`;
const categoryAmount = sql<number>`sum(${amountSatang} + case ${type} when 'expense' then ${feeSatang} else 0 end)`;

export const createAnalyticsRepository = (db: Db) => {
  const inRange = (userId: string, { from, to }: DayRange) =>
    and(
      eq(transactions.userId, userId),
      gte(transactions.slipDate, startOfDay(from)),
      lt(transactions.slipDate, startOfDay(to)),
    );
  return {
    /** Days without transactions are left out. */
    totalsByDay: (userId: string, range: DayRange) => {
      const day = dayOf(transactions.slipDate);
      return db
        .select({ day, incomeSatang: income, expenseSatang: expense })
        .from(transactions)
        .where(inRange(userId, range))
        .groupBy(day);
    },

    /** Highest first, income and expense together. */
    totalsByCategory: (userId: string, range: DayRange) =>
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
        .orderBy(desc(categoryAmount), categories.id),
  };
};

export type AnalyticsRepository = ReturnType<typeof createAnalyticsRepository>;
