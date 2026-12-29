import type { ChartBar } from "@/components/shared/income-expense-chart";
import type { Category } from "@/lib/categories";

export type Period = "7d" | "1m" | "6m" | "12m";

type Totals = {
  incomeSatang: number;
  expenseSatang: number;
  netSatang: number;
  /** Highest first, income and expense together. Categories with no transactions are left out. */
  categories: { category: Category; amountSatang: number }[];
};

export type MonthTotals = Totals & { month: string };
/** `bars` is oldest first: days for 7d, weeks for 1m, months for 6m and 12m. The last weeks can be in the future. */
export type PeriodTotals = Totals & { period: Period; bars: ChartBar[] };
