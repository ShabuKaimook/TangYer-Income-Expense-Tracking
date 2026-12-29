import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { PayeeInput } from "@/features/payees/types";
import { payees as api } from "@/mock/server";

export const usePayees = () => useQuery({ queryKey: ["payees"], queryFn: api.list });

const useRefresh = () => {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: ["payees"] });
};

/** Creates without an id, updates with one. */
export const useSavePayee = () => {
  const onSuccess = useRefresh();
  return useMutation({
    mutationFn: ({ id, values }: { id?: string; values: PayeeInput }) =>
      id ? api.update(id, values) : api.create(values),
    onSuccess,
  });
};

export const useDeletePayee = () => {
  const onSuccess = useRefresh();
  return useMutation({ mutationFn: (id: string) => api.remove(id), onSuccess });
};
