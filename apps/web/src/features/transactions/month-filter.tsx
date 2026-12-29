import { useState } from "react";
import { FilterButton, MultiChips } from "@/components/shared/chips";
import { FilterSheet } from "@/features/transactions/filter-sheet";
import { type TransactionSearch, toFilters } from "@/features/transactions/filters";
import { formatMonth, recentMonths } from "@/lib/date";
import { text } from "@/lib/text";

export type FilterProps = {
  search: TransactionSearch;
  currentMonth: string;
  now: Date;
  onChange: (change: Partial<TransactionSearch>) => void;
};

export function MonthFilter({ search, currentMonth, now, onChange }: FilterProps) {
  const applied = search.month ?? currentMonth;
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(applied);
  const options = recentMonths(now, 13).map((value) => ({ value, label: formatMonth(value) }));
  return (
    <>
      <FilterButton
        label={formatMonth(applied)}
        active={applied !== currentMonth}
        onClick={() => {
          setMonth(applied);
          setOpen(true);
        }}
      />
      <FilterSheet
        open={open}
        onOpenChange={setOpen}
        title={text.transactionsPage.monthTitle}
        filters={toFilters({ ...search, month }, currentMonth)}
        onApply={() => onChange({ month })}
        onClear={() => onChange({ month: undefined })}
      >
        {/* ChoiceChips keeps everything on one row, and 13 months need several. The newest tap wins, so one stays chosen. */}
        <MultiChips
          label={text.transactionsPage.monthTitle}
          options={options}
          value={[month]}
          onValueChange={(next) => setMonth(next.find((value) => value !== month) ?? month)}
        />
      </FilterSheet>
    </>
  );
}
