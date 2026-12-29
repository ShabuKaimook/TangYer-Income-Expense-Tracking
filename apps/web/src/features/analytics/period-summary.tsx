import { AnimatePresence, motion } from "motion/react";
import { MonthlyChart } from "@/components/shared/monthly-chart";
import { IncomeExpenseBars, SummaryCard } from "@/components/shared/summary-card";
import { Card, CardTitle } from "@/components/ui/card";
import { periodDays, visibleMonth } from "@/features/analytics/period";
import type { Period, PeriodTotals } from "@/features/analytics/types";
import { formatDate, formatMonth, monthKey } from "@/lib/date";
import { formatBaht } from "@/lib/money";
import { useCollapse } from "@/lib/motion";
import { text } from "@/lib/text";

const words = text.summaryPage;

const netLabel = (period: Period, now: Date) =>
  period === "1m" ? words.netOfMonth(formatMonth(monthKey(now))) : words.netOfLatest(words.periods[period]);

const datesOf = (period: Period, now: Date) => {
  const { from, to } = periodDays(period, now);
  return from === to ? formatDate(to) : words.dateRange(formatDate(from), formatDate(to));
};

type PeriodSummaryProps = {
  totals: PeriodTotals;
  showChart: boolean;
  chosenMonth: string | null;
  onChooseMonth: (month: string) => void;
};

/** Net, income and expense, then the months when the period has more than one. */
export function PeriodSummary({ totals, showChart, chosenMonth, onChooseMonth }: PeriodSummaryProps) {
  const { transition } = useCollapse();
  const { period, incomeSatang, expenseSatang, months } = totals;
  const now = new Date();
  const month = visibleMonth(months, chosenMonth);
  return (
    <div>
      <SummaryCard label={netLabel(period, now)} value={formatBaht(incomeSatang - expenseSatang, "always")}>
        <p className="-mt-2 mb-3 text-sm">{datesOf(period, now)}</p>
        <IncomeExpenseBars incomeSatang={incomeSatang} expenseSatang={expenseSatang} />
      </SummaryCard>
      <AnimatePresence initial={false}>
        {showChart && month && (
          <motion.div
            // Clipped only while it moves, so the card keeps its shadow.
            initial={{ height: 0, overflow: "hidden" }}
            animate={{ height: "auto", transitionEnd: { overflow: "visible" } }}
            exit={{ height: 0, overflow: "hidden" }}
            transition={transition}
          >
            <div className="pt-4">
              <Card className="flex flex-col gap-3 p-4">
                <CardTitle>{words.monthly}</CardTitle>
                <MonthlyChart months={months} selected={month} onSelect={onChooseMonth} />
              </Card>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
