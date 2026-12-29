import { useState } from "react";
import { FilterButton } from "@/components/shared/chips";
import { MoneyInput } from "@/components/shared/money-input";
import { Field } from "@/components/ui/field";
import { FilterSheet } from "@/features/transactions/filter-sheet";
import { amountLabel, isRangeValid, toFilters } from "@/features/transactions/filters";
import type { FilterProps } from "@/features/transactions/month-filter";
import { text } from "@/lib/text";

export function AmountFilter({ search, currentMonth, onChange }: FilterProps) {
  const [open, setOpen] = useState(false);
  const [min, setMin] = useState<number | null>(null);
  const [max, setMax] = useState<number | null>(null);
  const range = { min: min ?? undefined, max: max ?? undefined };
  const valid = isRangeValid(min, max);
  return (
    <>
      <FilterButton
        label={amountLabel(search)}
        active={search.min !== undefined || search.max !== undefined}
        onClick={() => {
          setMin(search.min ?? null);
          setMax(search.max ?? null);
          setOpen(true);
        }}
      />
      <FilterSheet
        open={open}
        onOpenChange={setOpen}
        title={text.transactionsPage.amountTitle}
        filters={toFilters({ ...search, ...range }, currentMonth)}
        valid={valid}
        onApply={() => onChange(range)}
        onClear={() => onChange({ min: undefined, max: undefined })}
      >
        <div className="grid grid-cols-2 items-start gap-3">
          <Field label={text.transactionsPage.min}>
            <MoneyInput valueSatang={min} onValueChange={setMin} />
          </Field>
          <Field label={text.transactionsPage.max} error={valid ? undefined : text.transactionsPage.rangeError}>
            <MoneyInput valueSatang={max} onValueChange={setMax} placeholder={text.transactionsPage.noLimit} />
          </Field>
        </div>
      </FilterSheet>
    </>
  );
}
