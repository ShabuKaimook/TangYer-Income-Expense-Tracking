import type { MonthTotal } from "@/components/shared/monthly-chart";
import type { Category } from "@/lib/categories";

export type Period = "7d" | "1m" | "6m" | "12m";

type Totals = {
  incomeSatang: number;
  expenseSatang: number;
  /** Highest first, income and expense together. Categories with no transactions are left out. */
  categories: { category: Category; amountSatang: number }[];
};

export type MonthTotals = Totals & { month: string };
/** `months` is oldest first, and empty for 7 days. */
export type PeriodTotals = Totals & { period: Period; months: MonthTotal[] };
