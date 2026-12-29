import type { TransactionFilters } from "@/features/transactions/types";

/** The filters as they appear in the URL. Amounts are satang. Anything invalid is dropped. */
export type TransactionSearch = { month?: string; categories?: string[]; min?: number; max?: number };

const amount = (value: unknown) => (typeof value === "number" && Number.isInteger(value) && value >= 0 ? value : undefined);

export const parseTransactionSearch = (search: Record<string, unknown>): TransactionSearch => {
  const { month, categories } = search;
  const ids = Array.isArray(categories) ? categories.filter((id): id is string => typeof id === "string" && id !== "") : [];
  const min = amount(search.min);
  const max = amount(search.max);
  return {
    ...(typeof month === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(month) && { month }),
    ...(ids.length > 0 && { categories: ids }),
    ...(min !== undefined && { min }),
    ...(max !== undefined && { max }),
  };
};

export const toFilters = ({ month, categories, min, max }: TransactionSearch, currentMonth: string): TransactionFilters => ({
  month: month ?? currentMonth,
  categoryIds: categories,
  minSatang: min,
  maxSatang: max,
});
