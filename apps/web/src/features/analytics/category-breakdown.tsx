import { ChartColumn } from "lucide-react";
import { CategoryRow } from "@/components/shared/category";
import { SectionLabel } from "@/components/shared/page";
import { StateMessage } from "@/components/shared/states";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { PeriodTotals } from "@/features/analytics/types";
import type { CategoryKind } from "@/lib/categories";
import { text } from "@/lib/text";

const words = text.summaryPage;

const CategoryShares = ({ totals, type }: { totals: PeriodTotals; type: CategoryKind }) => {
  const rows = totals.categories.filter(({ category }) => category.kind === type);
  const totalSatang = type === "income" ? totals.incomeSatang : totals.expenseSatang;
  if (rows.length === 0) {
    return (
      <Card>
        <StateMessage icon={ChartColumn} title={words.emptyKind[type]} description={words.emptyKindHint} />
      </Card>
    );
  }
  return (
    <section>
      <SectionLabel>{words.byCategory}</SectionLabel>
      <Card>
        <ul className="divide-y">
          {rows.map(({ category, amountSatang }) => (
            <li key={category.id}>
              <CategoryRow category={category} amountSatang={amountSatang} compare={{ totalSatang }} />
            </li>
          ))}
        </ul>
      </Card>
    </section>
  );
};

type CategoryBreakdownProps = {
  totals: PeriodTotals;
  type: CategoryKind;
  onTypeChange: (type: CategoryKind) => void;
};

export const CategoryBreakdown = ({ totals, type, onTypeChange }: CategoryBreakdownProps) => {
  return (
    <Tabs value={type} onValueChange={(next) => onTypeChange(next as CategoryKind)}>
      <TabsList aria-label={words.kind}>
        <TabsTrigger value="expense">{text.expense}</TabsTrigger>
        <TabsTrigger value="income">{text.income}</TabsTrigger>
      </TabsList>
      <TabsContent value="expense">
        <CategoryShares totals={totals} type="expense" />
      </TabsContent>
      <TabsContent value="income">
        <CategoryShares totals={totals} type="income" />
      </TabsContent>
    </Tabs>
  );
};
