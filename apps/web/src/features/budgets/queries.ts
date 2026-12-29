import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Budget } from "@/features/budgets/types";
import { budgets as api } from "@/mock/server";

/** null when no budget was ever set. */
export const useBudget = (month: string) => useQuery({ queryKey: ["budgets", month], queryFn: () => api.get(month) });

export const useSaveBudget = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (budget: Budget) => api.put(budget),
    onSuccess: () => client.invalidateQueries({ queryKey: ["budgets"] }),
  });
};
