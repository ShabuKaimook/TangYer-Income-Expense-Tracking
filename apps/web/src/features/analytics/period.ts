import type { Period } from "@/features/analytics/types";
import type { CategoryKind } from "@/lib/categories";
import { dayKey, monthKey, shiftMonth } from "@/lib/date";
import { text } from "@/lib/text";

const periods: readonly Period[] = ["7d", "1m", "6m", "12m"];
export const periodOptions = periods.map((value) => ({ value, label: text.summaryPage.periods[value] }));

const defaultPeriod: Period = "6m";
const defaultType: CategoryKind = "expense";

/** What the URL holds. Defaults and anything invalid are left out. */
export type SummarySearch = { period?: Period; type?: CategoryKind };

export const parseSummarySearch = ({ period, type }: Record<string, unknown>): SummarySearch => ({
  ...((period === "7d" || period === "1m" || period === "12m") && { period }),
  ...(type === "income" && { type }),
});

export const readSummarySearch = ({ period = defaultPeriod, type = defaultType }: SummarySearch) => ({ period, type });

const monthCounts = { "1m": 1, "6m": 6, "12m": 12 } as const;
const DAY_MS = 24 * 60 * 60 * 1000;

/** First and last day in Bangkok, both included. Months are calendar months, and the newest one ends today. */
export const periodDays = (period: Period, now: Date) => ({
  from:
    period === "7d"
      ? dayKey(new Date(now.getTime() - 6 * DAY_MS))
      : `${shiftMonth(monthKey(now), 1 - monthCounts[period])}-01`,
  to: dayKey(now),
});

/** Keeps the chosen bar while it is on the chart. Otherwise the newest one that has started. `bars` is oldest first. */
export const visibleBar = (bars: readonly { key: string }[], chosen: string | null, now: Date) =>
  (bars.find(({ key }) => key === chosen) ?? bars.findLast(({ key }) => key <= dayKey(now)))?.key ?? null;
