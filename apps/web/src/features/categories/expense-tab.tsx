import { useMonthTotals } from "@/features/analytics/queries";
import { useBudget } from "@/features/budgets/queries";
import { BudgetSummary } from "@/features/categories/budget-summary";
import { CategoryList } from "@/features/categories/category-list";
import { useCategories } from "@/features/categories/queries";
import { categoryRows } from "@/features/categories/rows";
import { TabFallback, TabLayout } from "@/features/categories/tab-layout";

export const ExpenseTab = ({ month }: { month: string }) => {
  const categories = useCategories();
  const totals = useMonthTotals(month);
  const budget = useBudget(month);
  if (!categories.data || !totals.data || budget.data === undefined)
    return <TabFallback queries={[categories, totals, budget]} />;

  const { expenseSatang, categories: byCategory } = totals.data;
  return (
    <TabLayout
      summary={
        <BudgetSummary month={month} spentSatang={expenseSatang} budgetSatang={budget.data?.amountSatang ?? null} />
      }
    >
      <CategoryList
        kind="expense"
        month={month}
        rows={categoryRows("expense", { categories: categories.data, totals: byCategory, budget: budget.data })}
        totalSatang={expenseSatang}
        compare={({ budgetSatang }) => ({ budgetSatang })}
      />
    </TabLayout>
  );
};
