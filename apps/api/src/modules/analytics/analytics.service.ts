import { dayKey, monthKey, shiftDay, shiftMonth, weekStarts } from "@/lib/date";
import type { AnalyticsRepository, DayRange } from "@/modules/analytics/analytics.repository";

export type Period = "7d" | "1m" | "6m" | "12m";

const monthCounts = { "1m": 1, "6m": 6, "12m": 12 } as const;

/** Where each bar starts, oldest first: days, weeks or months. */
const barStarts = (period: Period, now: Date) => {
  if (period === "7d") return Array.from({ length: 7 }, (_, index) => shiftDay(dayKey(now), index - 6));
  const month = monthKey(now);
  if (period === "1m") return weekStarts(month);
  const count = monthCounts[period];
  return Array.from({ length: count }, (_, index) => `${shiftMonth(month, index + 1 - count)}-01`);
};

const sum = <Key extends string>(rows: Record<Key, number>[], key: Key) => rows.reduce((total, row) => total + row[key], 0);

export const createAnalyticsService = (analytics: AnalyticsRepository, now = () => new Date()) => {
  const load = async (userId: string, range: DayRange) => {
    const [days, categories] = await Promise.all([
      analytics.totalsByDay(userId, range),
      analytics.totalsByCategory(userId, range),
    ]);
    const incomeSatang = sum(days, "incomeSatang");
    const expenseSatang = sum(days, "expenseSatang");
    const inCategories = sum(categories.filter(({ category }) => category.kind === "expense"), "amountSatang");
    return {
      days,
      totals: {
        incomeSatang,
        expenseSatang,
        netSatang: incomeSatang - expenseSatang,
        /** Fees on transfers and income. They belong to no expense category. */
        otherFeesSatang: expenseSatang - inCategories,
        categories,
      },
    };
  };

  return {
    month: async (userId: string, month: string) => {
      const { totals } = await load(userId, { from: `${month}-01`, to: `${shiftMonth(month, 1)}-01` });
      return { month, ...totals };
    },
    period: async (userId: string, period: Period) => {
      const today = now();
      const starts = barStarts(period, today);
      const end = period === "7d" ? shiftDay(dayKey(today), 1) : `${shiftMonth(monthKey(today), 1)}-01`;
      const { days, totals } = await load(userId, { from: starts[0] ?? end, to: end });
      const bars = starts.map((start, index) => {
        const next = starts[index + 1] ?? end;
        const inside = days.filter(({ day }) => day >= start && day < next);
        return {
          key: period === "6m" || period === "12m" ? start.slice(0, 7) : start,
          incomeSatang: sum(inside, "incomeSatang"),
          expenseSatang: sum(inside, "expenseSatang"),
        };
      });
      return { period, ...totals, bars };
    },
  };
};

export type AnalyticsService = ReturnType<typeof createAnalyticsService>;
