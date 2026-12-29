import { useState } from "react";
import { FilterButton } from "@/components/shared/chips";
import { MonthPicker } from "@/components/shared/month-picker";
import { Sheet } from "@/components/shared/sheet";
import { Button } from "@/components/ui/button";
import type { TransactionSearch } from "@/features/transactions/filters";
import { formatMonth } from "@/lib/date";
import { text } from "@/lib/text";

export type FilterProps = {
  search: TransactionSearch;
  currentMonth: string;
  onChange: (change: Partial<TransactionSearch>) => void;
};

/** Only one month can be chosen, so a tap uses it right away. */
export const MonthFilter = ({ search, currentMonth, onChange }: FilterProps) => {
  const applied = search.month ?? currentMonth;
  const [open, setOpen] = useState(false);
  const pick = (month: string) => {
    onChange({ month });
    setOpen(false);
  };
  return (
    <>
      <FilterButton label={formatMonth(applied)} active={applied !== currentMonth} onClick={() => setOpen(true)} />
      <Sheet
        open={open}
        onOpenChange={setOpen}
        title={text.transactionsPage.monthTitle}
        footer={
          <Button variant="outline" block onClick={() => pick(currentMonth)}>
            {text.transactionsPage.thisMonth}
          </Button>
        }
      >
        <MonthPicker value={applied} max={currentMonth} onSelect={pick} />
      </Sheet>
    </>
  );
};
