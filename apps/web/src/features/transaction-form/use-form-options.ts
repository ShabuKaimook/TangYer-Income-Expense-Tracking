import { useAccounts } from "@/features/accounts/queries";
import { useCategories } from "@/features/categories/queries";
import { usePayees } from "@/features/payees/queries";

/** The lists every form needs. `data` stays once loaded, even if a later refresh fails. */
export const useFormOptions = () => {
  const accounts = useAccounts();
  const categories = useCategories();
  // Only a help, so the form still works when these fail to load.
  const payees = usePayees();
  return {
    data:
      accounts.data && categories.data && !payees.isPending
        ? { accounts: accounts.data, categories: categories.data, payees: payees.data ?? [] }
        : undefined,
    isError: accounts.isError || categories.isError,
    isFetching: accounts.isFetching || categories.isFetching,
    refetch: () => Promise.all([accounts, categories].filter(({ isError }) => isError).map(({ refetch }) => refetch())),
  };
};
