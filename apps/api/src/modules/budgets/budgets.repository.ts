import { and, desc, eq, lte } from "drizzle-orm";
import { first } from "@/db/first";
import type { Database } from "@/db/database";

export type Budget = {
  /** `2026-12`. The month it was set in. */
  month: string;
  amountSatang: number;
  categories: { categoryId: string; amountSatang: number }[];
};

export const createBudgetsRepository = ({ db, tables, runAll }: Database) => {
  const { budgets, categoryBudgets } = tables;

  /** The budget of this month, or the latest earlier one. */
  const findInUse = async (userId: string, month: string): Promise<Budget | null> => {
    const budget = await first(
      db
        .select({ month: budgets.month, amountSatang: budgets.amountSatang })
        .from(budgets)
        .where(and(eq(budgets.userId, userId), lte(budgets.month, month)))
        .orderBy(desc(budgets.month))
        .limit(1),
    );
    if (!budget) return null;
    const categories = await db
      .select({ categoryId: categoryBudgets.categoryId, amountSatang: categoryBudgets.amountSatang })
      .from(categoryBudgets)
      .where(and(eq(categoryBudgets.userId, userId), eq(categoryBudgets.month, budget.month)));
    return { ...budget, categories };
  };

  /** Replaces the whole month at once, so a failure never leaves half a budget. */
  const save = async (userId: string, { month, amountSatang, categories }: Budget) => {
    const rows = categories.map((category) => ({ ...category, userId, month }));
    await runAll((db) => [
      db
        .insert(budgets)
        .values({ userId, month, amountSatang })
        .onConflictDoUpdate({ target: [budgets.userId, budgets.month], set: { amountSatang } }),
      db.delete(categoryBudgets).where(and(eq(categoryBudgets.userId, userId), eq(categoryBudgets.month, month))),
      ...(rows.length > 0 ? [db.insert(categoryBudgets).values(rows)] : []),
    ]);
  };

  return { findInUse, save };
};

export type BudgetsRepository = ReturnType<typeof createBudgetsRepository>;
