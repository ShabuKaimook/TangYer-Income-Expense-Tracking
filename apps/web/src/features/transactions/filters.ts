import type { TransactionFilters } from "@/features/transactions/types";
import { formatBaht, formatBahtInput } from "@/lib/money";
import { text } from "@/lib/text";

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

/** Leaves out everything that is the same as the default, so the URL stays short. */
export const cleanSearch = ({ month, categories, min, max }: TransactionSearch, currentMonth: string): TransactionSearch => ({
  ...(month && month !== currentMonth && { month }),
  ...(categories?.length && { categories }),
  ...(min && { min }),
  ...(max !== undefined && { max }),
});

/** Whether anything other than the month narrows the list. */
export const isNarrowed = ({ categories, min, max }: TransactionSearch) =>
  Boolean(categories?.length) || min !== undefined || max !== undefined;

export const isRangeValid = (min: number | null, max: number | null) => min === null || max === null || min <= max;

/** `฿100–500`, `฿100 ขึ้นไป`, `ไม่เกิน ฿500`, or the plain name when there is no limit. */
export const amountLabel = ({ min, max }: Pick<TransactionSearch, "min" | "max">) => {
  if (min !== undefined && max !== undefined) return `${formatBaht(min)}–${formatBahtInput(max)}`;
  if (min !== undefined) return text.transactionsPage.minOnly(formatBaht(min));
  if (max !== undefined) return text.transactionsPage.maxOnly(formatBaht(max));
  return text.transactionsPage.amount;
};
