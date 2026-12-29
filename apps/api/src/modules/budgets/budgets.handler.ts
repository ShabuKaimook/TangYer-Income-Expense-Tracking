import type { WithUser } from "@/lib/http";
import type { Budget } from "@/modules/budgets/budgets.repository";
import type { BudgetsService } from "@/modules/budgets/budgets.service";

type WithMonth = WithUser & { params: { month: string } };

export const createBudgetsHandler = (budgets: BudgetsService) => {
  // Wrapped, because a bare null would be sent as an empty body.
  const get = async ({ userId, params }: WithMonth) => ({ budget: await budgets.get(userId, params.month) });

  const save = async ({ userId, params, body }: WithMonth & { body: Omit<Budget, "month"> }) => ({
    budget: await budgets.save(userId, { ...body, month: params.month }),
  });

  return { get, save };
};

export type BudgetsHandler = ReturnType<typeof createBudgetsHandler>;
