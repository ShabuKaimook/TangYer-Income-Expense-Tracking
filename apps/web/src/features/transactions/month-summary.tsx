import { CircleAlert } from "lucide-react";
import { StateMessage } from "@/components/shared/states";
import { SummaryCard, SummaryStat } from "@/components/shared/summary-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useMonthTotals } from "@/features/analytics/queries";
import { formatMonth } from "@/lib/date";
import { formatBaht } from "@/lib/money";
import { text } from "@/lib/text";

/** Always the whole month. The category and amount filters only change the list. */
export function MonthSummary({ month }: { month: string }) {
  const { data, isError, isFetching, refetch } = useMonthTotals(month);
  if (data) {
    return (
      <SummaryCard
        label={text.transactionsPage.net(formatMonth(month))}
        value={formatBaht(data.incomeSatang - data.expenseSatang, "always")}
      >
        <div className="flex flex-wrap gap-2">
          <SummaryStat label={text.incomeShort} value={formatBaht(data.incomeSatang, "always")} />
          <SummaryStat label={text.expenseShort} value={formatBaht(-data.expenseSatang)} />
        </div>
      </SummaryCard>
    );
  }
  if (isError) {
    return (
      <Card>
        <StateMessage
          tone="error"
          icon={CircleAlert}
          title={text.transactionsPage.totalsError}
          description={text.transactionsPage.errorHint}
          action={
            <Button variant="outline" loading={isFetching} onClick={() => refetch()}>
              {text.transactionsPage.retry}
            </Button>
          }
        />
      </Card>
    );
  }
  return (
    <div role="status" aria-label={text.loading}>
      <Skeleton className="h-33.5 rounded-2xl sm:h-35.5" />
    </div>
  );
}
