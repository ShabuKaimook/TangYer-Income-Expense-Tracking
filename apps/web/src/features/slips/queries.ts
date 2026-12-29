import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { refreshMoney } from "@/lib/query";
import type { TransactionInput } from "@/lib/transactions";
import { slips as api } from "@/mock/server";

/** Oldest first. Its length is the number on the "needs review" badge. */
export const useSlipsToReview = () => useQuery({ queryKey: ["slips", "needs_review"], queryFn: api.needsReview });

export const useUploadSlip = () => {
  const client = useQueryClient();
  return useMutation({ mutationFn: (file: File) => api.upload(file), onSuccess: () => refreshMoney(client) });
};

export const useConfirmSlip = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: TransactionInput }) => api.confirm(id, input),
    onSuccess: () => refreshMoney(client),
  });
};
