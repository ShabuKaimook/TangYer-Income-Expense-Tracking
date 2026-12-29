import { AmountFilter } from "@/features/transactions/amount-filter";
import { CategoryFilter } from "@/features/transactions/category-filter";
import { type FilterProps, MonthFilter } from "@/features/transactions/month-filter";
import { text } from "@/lib/text";

export const FilterBar = (props: FilterProps) => {
  return (
    // Each button is as wide as its label needs. The month is short and always shown in full.
    <div role="group" aria-label={text.transactionsPage.filters} className="flex gap-2">
      <div className="flex shrink-0 grow">
        <MonthFilter {...props} />
      </div>
      <div className="flex min-w-0 flex-auto">
        <CategoryFilter {...props} />
      </div>
      <div className="flex min-w-0 flex-auto">
        <AmountFilter {...props} />
      </div>
    </div>
  );
};
