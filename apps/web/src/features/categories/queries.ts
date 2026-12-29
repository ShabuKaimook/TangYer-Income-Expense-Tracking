import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Category } from "@/lib/categories";
import { refreshMoney } from "@/lib/query";
import { categories as api } from "@/mock/server";

export const useCategories = () => useQuery({ queryKey: ["categories"], queryFn: api.list });

/** Creates without an id, updates with one. */
export const useSaveCategory = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, values }: { id?: string; values: Omit<Category, "id"> }) =>
      id ? api.update(id, values) : api.create(values),
    onSuccess: () => Promise.all([client.invalidateQueries({ queryKey: ["categories"] }), refreshMoney(client)]),
  });
};
