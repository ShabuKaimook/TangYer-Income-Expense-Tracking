import { and, desc, eq, lte } from "drizzle-orm";
import type { Db } from "@/db/client";
import { budgets, categoryBudgets } from "@/db/schema";

export type Budget = {
  /** `2026-12`. The month it was set in. */
  month: string;
  amountSatang: number;
  categories: { categoryId: string; amountSatang: number }[];
};

export const createBudgetsRepository = (db: Db) => {
  /** The budget of this month, or the latest earlier one. */
  const findInUse = async (userId: string, month: string): Promise<Budget | null> => {
    const budget = await db
      .select({ month: budgets.month, amountSatang: budgets.amountSatang })
      .from(budgets)
      .where(and(eq(budgets.userId, userId), lte(budgets.month, month)))
      .orderBy(desc(budgets.month))
      .limit(1)
      .get();
    if (!budget) return null;
    const categories = await db
      .select({ categoryId: categoryBudgets.categoryId, amountSatang: categoryBudgets.amountSatang })
      .from(categoryBudgets)
      .where(and(eq(categoryBudgets.userId, userId), eq(categoryBudgets.month, budget.month)));
    return { ...budget, categories };
  };

  /** Replaces the whole month at once, so a failure never leaves half a budget. */
  const save = async (userId: string, { month, amountSatang, categories }: Budget) => {
    const save = db
      .insert(budgets)
      .values({ userId, month, amountSatang })
      .onConflictDoUpdate({ target: [budgets.userId, budgets.month], set: { amountSatang } });
    const clear = db
      .delete(categoryBudgets)
      .where(and(eq(categoryBudgets.userId, userId), eq(categoryBudgets.month, month)));
    const rows = categories.map((category) => ({ ...category, userId, month }));
    if (rows.length) await db.batch([save, clear, db.insert(categoryBudgets).values(rows)]);
    else await db.batch([save, clear]);
  };

  return { findInUse, save };
};

export type BudgetsRepository = ReturnType<typeof createBudgetsRepository>;
