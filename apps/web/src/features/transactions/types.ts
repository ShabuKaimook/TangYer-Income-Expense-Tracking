import type { Transaction } from "@/lib/transactions";

export type TransactionFilters = {
  /** `2026-12` */
  month?: string;
  categoryIds?: string[];
  /** Compare the amount without its sign. */
  minSatang?: number;
  maxSatang?: number;
};

export type TransactionPage = {
  items: Transaction[];
  nextCursor: string | null;
  total: number;
  /** Net of each whole day on this page that matches the filters, by `2026-12-29`. */
  dayNets: Record<string, number>;
};
