import { useAccounts } from "@/features/accounts/queries";
import { useCategories } from "@/features/categories/queries";

/** The two lists every form needs. `data` stays once loaded, even if a later refresh fails. */
export const useFormOptions = () => {
  const accounts = useAccounts();
  const categories = useCategories();
  return {
    data: accounts.data && categories.data && { accounts: accounts.data, categories: categories.data },
    isError: accounts.isError || categories.isError,
    isFetching: accounts.isFetching || categories.isFetching,
    refetch: () => Promise.all([accounts, categories].filter(({ isError }) => isError).map(({ refetch }) => refetch())),
  };
};
