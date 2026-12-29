import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Account } from "@/features/accounts/types";
import { refreshMoney } from "@/lib/query";
import { accounts as api } from "@/mock/server";

export const useAccounts = () => useQuery({ queryKey: ["accounts"], queryFn: api.list });

const useRefresh = () => {
  const client = useQueryClient();
  return () => Promise.all([client.invalidateQueries({ queryKey: ["accounts"] }), refreshMoney(client)]);
};

/** Creates without an id, updates with one. */
export const useSaveAccount = () => {
  const onSuccess = useRefresh();
  return useMutation({
    mutationFn: ({ id, values }: { id?: string; values: Omit<Account, "id"> }) =>
      id ? api.update(id, values) : api.create(values),
    onSuccess,
  });
};

export const useDeleteAccount = () => {
  const onSuccess = useRefresh();
  return useMutation({ mutationFn: (id: string) => api.remove(id), onSuccess });
};
