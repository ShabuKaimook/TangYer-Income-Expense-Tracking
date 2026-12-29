import { useNavigate } from "@tanstack/react-router";
import { TriangleAlert } from "lucide-react";
import { useState } from "react";
import { Page, PageHeader, SectionLabel } from "@/components/shared/page";
import { ListSkeleton, StateMessage } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useMonthTotals } from "@/features/analytics/queries";
import { BudgetForm, budgetLayout, budgetListArea } from "@/features/budgets/budget-form";
import { useBudget } from "@/features/budgets/queries";
import { useCategories } from "@/features/categories/queries";
import { formatMonth, monthKey } from "@/lib/date";
import { text } from "@/lib/text";

const copy = text.budgetPage;

export const BudgetPage = () => {
  const navigate = useNavigate();
  const [month] = useState(() => monthKey(new Date()));
  return (
    <Page>
      <PageHeader title={copy.title(formatMonth(month))} onBack={() => navigate({ to: "/categories" })} />
      <BudgetContent month={month} onSaved={() => navigate({ to: "/categories", replace: true })} />
    </Page>
  );
};

const BudgetContent = ({ month, onSaved }: { month: string; onSaved: () => void }) => {
  const budget = useBudget(month);
  const categories = useCategories();
  const totals = useMonthTotals(month);

  // Data first: a failed refetch must not take the form away.
  if (budget.data !== undefined && categories.data && totals.data) {
    return (
      <BudgetForm
        month={month}
        budget={budget.data}
        categories={categories.data.filter(({ kind }) => kind === "expense")}
        spentSatang={new Map(totals.data.categories.map(({ category, amountSatang }) => [category.id, amountSatang]))}
        onSaved={onSaved}
      />
    );
  }

  const failed = [budget, categories, totals].filter(({ isError }) => isError);
  if (failed.length > 0) {
    return (
      <Card>
        <StateMessage
          tone="error"
          icon={TriangleAlert}
          title={copy.loadFailed}
          description={copy.loadFailedHint}
          action={<Button onClick={() => failed.forEach(({ refetch }) => void refetch())}>{copy.retry}</Button>}
        />
      </Card>
    );
  }

  return (
    <div className={budgetLayout}>
      <Skeleton className="h-46 rounded-2xl sm:h-48 lg:col-span-2" />
      <div className={budgetListArea}>
        <SectionLabel>{copy.split}</SectionLabel>
        <ListSkeleton rows={6} />
      </div>
    </div>
  );
};
