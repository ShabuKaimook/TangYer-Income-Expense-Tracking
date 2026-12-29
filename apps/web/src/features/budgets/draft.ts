import type { Budget } from "@/features/budgets/types";

/** What is typed in the form. null means the input is empty. */
export type BudgetDraft = {
  monthSatang: number | null;
  /** By category id. */
  categories: Record<string, number | null>;
};

/** Only the given categories are kept, so an amount the page cannot show is never counted. */
export const toDraft = (budget: Budget | null, categoryIds: readonly string[]): BudgetDraft => {
  const saved = new Map(budget?.categories.map(({ categoryId, amountSatang }) => [categoryId, amountSatang]));
  return {
    monthSatang: budget?.amountSatang ?? null,
    categories: Object.fromEntries(categoryIds.map((id) => [id, saved.get(id) ?? null])),
  };
};

/** Empty and 0 both mean no budget. */
export const toBudget = (month: string, draft: BudgetDraft): Budget => ({
  month,
  amountSatang: draft.monthSatang ?? 0,
  categories: Object.entries(draft.categories).flatMap(([categoryId, amountSatang]) =>
    amountSatang ? [{ categoryId, amountSatang }] : [],
  ),
});

export type BudgetCheck = {
  assignedSatang: number;
  /** Below zero when the categories add up to more than the month. */
  unassignedSatang: number;
  problem: "monthMissing" | "over" | null;
};

export const checkBudget = ({ monthSatang, categories }: BudgetDraft): BudgetCheck => {
  const assignedSatang = Object.values(categories).reduce<number>((sum, amount) => sum + (amount ?? 0), 0);
  const unassignedSatang = (monthSatang ?? 0) - assignedSatang;
  const problem = !monthSatang ? "monthMissing" : unassignedSatang < 0 ? "over" : null;
  return { assignedSatang, unassignedSatang, problem };
};
