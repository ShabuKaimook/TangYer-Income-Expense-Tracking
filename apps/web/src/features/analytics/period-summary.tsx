import { IncomeExpenseChart } from "@/components/shared/income-expense-chart";
import { SummaryCard } from "@/components/shared/summary-card";
import { IncomeExpenseBars } from "@/components/shared/summary-bars";
import { Card, CardTitle } from "@/components/ui/card";
import { periodDays, visibleBar } from "@/features/analytics/period";
import type { Period, PeriodTotals } from "@/features/analytics/types";
import { formatDate, formatMonth, monthKey } from "@/lib/date";
import { formatBaht } from "@/lib/money";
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
  chosenBar: string | null;
  onChooseBar: (key: string) => void;
};

/** Net, income and expense, then a chart by day, week or month. */
export function PeriodSummary({ totals, showChart, chosenBar, onChooseBar }: PeriodSummaryProps) {
  const { period, incomeSatang, expenseSatang, bars } = totals;
  const now = new Date();
  const selected = visibleBar(bars, chosenBar, now);
  return (
    <div className="flex flex-col gap-4">
      <SummaryCard label={netLabel(period, now)} value={formatBaht(incomeSatang - expenseSatang, "always")}>
        <p className="-mt-2 mb-3 text-sm">{datesOf(period, now)}</p>
        <IncomeExpenseBars incomeSatang={incomeSatang} expenseSatang={expenseSatang} />
      </SummaryCard>
      {showChart && selected && (
        <Card className="flex flex-col gap-3 p-4">
          <CardTitle>{words.chart[period]}</CardTitle>
          <IncomeExpenseChart bars={bars} selected={selected} onSelect={onChooseBar} />
        </Card>
      )}
    </div>
  );
}
