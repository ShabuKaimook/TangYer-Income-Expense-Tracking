import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { user as api } from "@/mock/server";

export const useUser = () => useQuery({ queryKey: ["user"], queryFn: api.get });

export const useUpdateEmail = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (email: string) => api.updateEmail(email),
    onSuccess: () => client.invalidateQueries({ queryKey: ["user"] }),
  });
};

export const useUpdatePassword = () =>
  useMutation({ mutationFn: ({ current, next }: { current: string; next: string }) => api.updatePassword(current, next) });
