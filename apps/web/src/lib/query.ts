import type { QueryClient } from "@tanstack/react-query";

/** Every total depends on transactions and categories, so they all refresh together. */
export const refreshMoney = (client: QueryClient) =>
  Promise.all(
    ["transactions", "analytics", "budgets", "slips", "payees"].map((key) => client.invalidateQueries({ queryKey: [key] })),
  );
