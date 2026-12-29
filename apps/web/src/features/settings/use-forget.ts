import { type MutationState, useQueryClient } from "@tanstack/react-query";

/** TanStack keeps finished mutations for five minutes. Passwords and token secrets must not stay that long. */
export const useForget = () => {
  const cache = useQueryClient().getMutationCache();
  return (matches: (state: MutationState<unknown, Error, unknown, unknown>) => boolean) => {
    for (const mutation of cache.findAll({ predicate: ({ state }) => matches(state) })) cache.remove(mutation);
  };
};
