import type { MonthTotals } from "@/features/analytics/types";
import type { Budget } from "@/features/budgets/types";
import type { Category, CategoryKind } from "@/lib/categories";

export type CategoryTotal = {
  category: Category;
  amountSatang: number;
  /** null when the category has no budget. */
  budgetSatang: number | null;
};

type Sources = {
  categories: readonly Category[];
  totals: MonthTotals["categories"];
  budget?: Budget | null;
};

/** Every category of one kind, highest amount first. The ones with nothing yet keep their usual order at the end. */
export const categoryRows = (kind: CategoryKind, { categories, totals, budget }: Sources): CategoryTotal[] => {
  const amounts = new Map(totals.map(({ category, amountSatang }) => [category.id, amountSatang]));
  const budgets = new Map(budget?.categories.map(({ categoryId, amountSatang }) => [categoryId, amountSatang]));
  return categories
    .filter((category) => category.kind === kind)
    .map((category) => ({
      category,
      amountSatang: amounts.get(category.id) ?? 0,
      budgetSatang: budgets.get(category.id) ?? null,
    }))
    .sort((a, b) => b.amountSatang - a.amountSatang);
};
