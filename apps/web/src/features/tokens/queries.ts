import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { TokenScope } from "@/features/tokens/types";
import { tokens as api } from "@/mock/server";

export const useTokens = () => useQuery({ queryKey: ["tokens"], queryFn: api.list });

/** Returns the secret once. Do not store it. */
export const useCreateToken = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ name, scope }: { name: string; scope: TokenScope }) => api.create(name, scope),
    onSuccess: () => client.invalidateQueries({ queryKey: ["tokens"] }),
  });
};

export const useRevokeToken = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.revoke(id),
    onSuccess: () => client.invalidateQueries({ queryKey: ["tokens"] }),
  });
};
