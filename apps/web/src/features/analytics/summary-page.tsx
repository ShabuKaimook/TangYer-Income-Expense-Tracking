import { Link } from "@tanstack/react-router";
import { ChartColumn, TriangleAlert } from "lucide-react";
import { type ReactNode, useState } from "react";
import { ChoiceChips } from "@/components/shared/chips";
import { Page, PageHeader } from "@/components/shared/page";
import { StateMessage } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CategoryBreakdown } from "@/features/analytics/category-breakdown";
import { parseSummarySearch, periodOptions, readSummarySearch, type SummarySearch } from "@/features/analytics/period";
import { PeriodSummary } from "@/features/analytics/period-summary";
import { SummarySkeleton } from "@/features/analytics/summary-skeleton";
import { useLatestTotals } from "@/features/analytics/use-latest-totals";
import { text } from "@/lib/text";
import { cn } from "@/lib/utils";

const words = text.summaryPage;

const Columns = ({ dimmed = false, children }: { dimmed?: boolean; children: ReactNode }) => (
  <div
    aria-busy={dimmed || undefined}
    className={cn("grid grid-cols-1 items-start gap-4 transition-opacity lg:grid-cols-2", dimmed && "opacity-60")}
  >
    {children}
  </div>
);

function EmptyPeriod() {
  return (
    <Card>
      <StateMessage
        icon={ChartColumn}
        title={words.empty}
        description={words.emptyHint}
        action={
          <Button asChild variant="outline">
            <Link to="/transactions/new">{text.add}</Link>
          </Button>
        }
      />
    </Card>
  );
}

function FailedPeriod({ retrying, onRetry }: { retrying: boolean; onRetry: () => void }) {
  return (
    <Card>
      <StateMessage
        tone="error"
        icon={TriangleAlert}
        title={words.error}
        description={words.errorHint}
        action={
          <Button loading={retrying} onClick={onRetry}>
            {words.retry}
          </Button>
        }
      />
    </Card>
  );
}

type SummaryPageProps = { search: SummarySearch; onSearchChange: (search: SummarySearch) => void };

export function SummaryPage({ search, onSearchChange }: SummaryPageProps) {
  const { period, type } = readSummarySearch(search);
  const { totals, stale, failed, retrying, retry } = useLatestTotals(period);
  const [chosenMonth, setChosenMonth] = useState<string | null>(null);
  const change = (next: Partial<ReturnType<typeof readSummarySearch>>) =>
    onSearchChange(parseSummarySearch({ period, type, ...next }));

  const content = () => {
    if (failed) return <FailedPeriod retrying={retrying} onRetry={retry} />;
    if (!totals) {
      return (
        <Columns>
          <SummarySkeleton showChart={period === "6m" || period === "12m"} />
        </Columns>
      );
    }
    const empty = totals.categories.length === 0;
    return (
      <Columns dimmed={stale}>
        <PeriodSummary
          totals={totals}
          showChart={!empty && totals.months.length > 1}
          chosenMonth={chosenMonth}
          onChooseMonth={setChosenMonth}
        />
        {empty ? (
          <EmptyPeriod />
        ) : (
          <CategoryBreakdown totals={totals} type={type} onTypeChange={(next) => change({ type: next })} />
        )}
      </Columns>
    );
  };

  return (
    <Page>
      <PageHeader title={words.title} />
      <div className="lg:max-w-md">
        <ChoiceChips
          label={words.period}
          options={periodOptions}
          value={period}
          onValueChange={(next) => change({ period: next })}
        />
      </div>
      {content()}
    </Page>
  );
}
