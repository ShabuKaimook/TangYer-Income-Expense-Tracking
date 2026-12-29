import { SummaryCard } from "@/components/shared/summary-card";
import { useMonthTotals } from "@/features/analytics/queries";
import { CategoryList } from "@/features/categories/category-list";
import { useCategories } from "@/features/categories/queries";
import { categoryRows } from "@/features/categories/rows";
import { TabFallback, TabLayout } from "@/features/categories/tab-layout";
import { formatMonth } from "@/lib/date";
import { formatBaht } from "@/lib/money";
import { text } from "@/lib/text";

const t = text.categoriesPage;

export const IncomeTab = ({ month }: { month: string }) => {
  const categories = useCategories();
  const totals = useMonthTotals(month);
  if (!categories.data || !totals.data) return <TabFallback queries={[categories, totals]} />;

  const { incomeSatang, categories: byCategory } = totals.data;
  const rows = categoryRows("income", { categories: categories.data, totals: byCategory });
  return (
    <TabLayout
      summary={
        <SummaryCard label={t.incomeIn(formatMonth(month))} value={formatBaht(incomeSatang)}>
          <p className="text-sm">{t.count(rows.length)}</p>
        </SummaryCard>
      }
    >
      <CategoryList
        kind="income"
        month={month}
        rows={rows}
        totalSatang={incomeSatang}
        compare={() => ({ totalSatang: incomeSatang })}
      />
    </TabLayout>
  );
};
