import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { TransactionFilters } from "@/features/transactions/types";
import { refreshMoney } from "@/lib/query";
import type { TransactionInput } from "@/lib/transactions";
import { transactions as api } from "@/mock/server";

/** 30 at a time. Call `fetchNextPage` near the end of the list. */
export const useTransactions = (filters: TransactionFilters) =>
  useInfiniteQuery({
    queryKey: ["transactions", "list", filters],
    queryFn: ({ pageParam }) => api.list(filters, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (page) => page.nextCursor,
  });

export const useTransaction = (id: string) =>
  useQuery({ queryKey: ["transactions", "one", id], queryFn: () => api.get(id), retry: false });

export const useCreateTransaction = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ input, image }: { input: TransactionInput; image: File | null }) => api.create(input, image),
    onSuccess: () => refreshMoney(client),
  });
};

export const useUpdateTransaction = (id: string) => {
  const client = useQueryClient();
  return useMutation({ mutationFn: (input: TransactionInput) => api.update(id, input), onSuccess: () => refreshMoney(client) });
};

export const useDeleteTransaction = () => {
  const client = useQueryClient();
  return useMutation({ mutationFn: (id: string) => api.remove(id), onSuccess: () => refreshMoney(client) });
};
