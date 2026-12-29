import { AppError } from "@/lib/errors";
import type { Budget, BudgetsRepository } from "@/modules/budgets/budgets.repository";
import type { CategoriesService } from "@/modules/categories/categories.service";

type Needs = { budgets: BudgetsRepository; categories: Pick<CategoriesService, "list"> };

export const createBudgetsService = ({ budgets, categories }: Needs) => {
  /** null when no budget was ever set. */
  const get = budgets.findInUse;

  const save = async (userId: string, budget: Budget): Promise<Budget> => {
    // 0 is the same as no budget for that category.
    const assigned = budget.categories.filter(({ amountSatang }) => amountSatang > 0);
    if (assigned.reduce((sum, { amountSatang }) => sum + amountSatang, 0) > budget.amountSatang)
      throw new AppError("invalid", "The categories add up to more than the month's budget");
    if (new Set(assigned.map(({ categoryId }) => categoryId)).size !== assigned.length)
      throw new AppError("invalid", "A category can be used once");
    const own = new Set((await categories.list(userId)).filter(({ kind }) => kind === "expense").map(({ id }) => id));
    if (!assigned.every(({ categoryId }) => own.has(categoryId)))
      throw new AppError("invalid", "Unknown expense category");
    const saved = { ...budget, categories: assigned };
    await budgets.save(userId, saved);
    return saved;
  };

  return { get, save };
};

export type BudgetsService = ReturnType<typeof createBudgetsService>;
