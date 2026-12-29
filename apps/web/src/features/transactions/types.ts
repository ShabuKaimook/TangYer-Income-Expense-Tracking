import type { Transaction } from "@/lib/transactions";

export type TransactionFilters = {
  /** `2026-12` */
  month?: string;
  categoryIds?: string[];
  /** Compare the amount without its sign. */
  minSatang?: number;
  maxSatang?: number;
};

export type TransactionPage = { items: Transaction[]; nextCursor: string | null; total: number };
