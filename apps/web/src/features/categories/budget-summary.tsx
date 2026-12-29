import { Link } from "@tanstack/react-router";
import { SummaryCard } from "@/components/shared/summary-card";
import { BudgetBar } from "@/components/shared/summary-bars";
import { Button } from "@/components/ui/button";
import { formatMonth } from "@/lib/date";
import { formatBaht } from "@/lib/money";
import { text } from "@/lib/text";

const t = text.categoriesPage;

type BudgetSummaryProps = {
  month: string;
  spentSatang: number;
  /** null when no budget was ever set. */
  budgetSatang: number | null;
};

export const BudgetSummary = ({ month, spentSatang, budgetSatang }: BudgetSummaryProps) => {
  const monthName = formatMonth(month);
  if (budgetSatang === null)
    return (
      <SummaryCard label={t.spentIn(monthName)} value={formatBaht(spentSatang)}>
        <p>{t.noBudgetYet}</p>
        <Button
          asChild
          variant="secondary"
          size="sm"
          className="mt-3 focus-visible:ring-primary-foreground focus-visible:ring-offset-primary"
        >
          <Link to="/categories/budget">{t.setBudget}</Link>
        </Button>
      </SummaryCard>
    );

  const left = budgetSatang - spentSatang;
  return (
    <SummaryCard
      label={left < 0 ? t.over(monthName) : t.left(monthName)}
      value={formatBaht(Math.abs(left))}
      action={
        <Link
          to="/categories/budget"
          // The negative margin keeps the tap area at 44px without making the card taller.
          className="-my-2.5 -mr-3 flex h-11 items-center rounded-xl px-3 text-sm font-semibold underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-inset"
        >
          {t.editBudget}
        </Link>
      }
    >
      <BudgetBar
        usedSatang={spentSatang}
        totalSatang={budgetSatang}
        startLabel={t.spent(formatBaht(spentSatang))}
        endLabel={t.budget(formatBaht(budgetSatang))}
      />
    </SummaryCard>
  );
};
