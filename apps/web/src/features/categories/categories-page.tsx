import { Page, PageHeader } from "@/components/shared/page";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AddCategory } from "@/features/categories/add-category";
import { ExpenseTab } from "@/features/categories/expense-tab";
import { IncomeTab } from "@/features/categories/income-tab";
import type { CategoryKind } from "@/lib/categories";
import { monthKey } from "@/lib/date";
import { text } from "@/lib/text";

type CategoriesPageProps = { kind: CategoryKind; onKindChange: (kind: CategoryKind) => void };

export const CategoriesPage = ({ kind, onKindChange }: CategoriesPageProps) => {
  const month = monthKey(new Date());
  return (
    <Page>
      <PageHeader title={text.categoriesPage.title} action={<AddCategory kind={kind} onSaved={onKindChange} />} />
      <Tabs value={kind} onValueChange={(next) => onKindChange(next === "income" ? "income" : "expense")}>
        <TabsList aria-label={text.categoryForm.kind}>
          <TabsTrigger value="expense">{text.expense}</TabsTrigger>
          <TabsTrigger value="income">{text.income}</TabsTrigger>
        </TabsList>
        <TabsContent value="expense">
          <ExpenseTab month={month} />
        </TabsContent>
        <TabsContent value="income">
          <IncomeTab month={month} />
        </TabsContent>
      </Tabs>
    </Page>
  );
};
