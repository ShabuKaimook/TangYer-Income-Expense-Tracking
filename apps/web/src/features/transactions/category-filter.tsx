import { useState } from "react";
import { FilterButton, MultiChips } from "@/components/shared/chips";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCategories } from "@/features/categories/queries";
import { FilterSheet } from "@/features/transactions/filter-sheet";
import { toFilters } from "@/features/transactions/filters";
import type { FilterProps } from "@/features/transactions/month-filter";
import type { Category } from "@/lib/categories";
import { text } from "@/lib/text";

const labelFor = (ids: string[], categories: Category[] = []) => {
  if (ids.length === 0) return text.transactionsPage.category;
  const only = ids.length === 1 && categories.find(({ id }) => id === ids[0]);
  return only ? only.name : text.transactionsPage.categoryCount(ids.length);
};

function CategoryChoices({ value, onValueChange }: { value: string[]; onValueChange: (value: string[]) => void }) {
  const { data, isError, isFetching, refetch } = useCategories();
  if (isError && !data) {
    return (
      <div role="alert" className="flex items-center justify-between gap-3">
        <p className="text-destructive">{text.transactionsPage.categoryError}</p>
        <Button variant="outline" size="sm" loading={isFetching} onClick={() => refetch()}>
          {text.transactionsPage.retry}
        </Button>
      </div>
    );
  }
  if (!data) {
    return (
      <div role="status" aria-label={text.loading} className="flex flex-wrap gap-2">
        {["w-20", "w-24", "w-20", "w-28", "w-24", "w-20"].map((width, index) => (
          <Skeleton key={index} className={`h-11 ${width}`} />
        ))}
      </div>
    );
  }
  // An income and an expense category can share a name, so each type has its own heading.
  return (
    <div className="flex flex-col gap-4">
      {(["expense", "income"] as const).map((kind) => (
        <div key={kind} className="flex flex-col gap-2">
          <p aria-hidden className="text-sm font-medium text-muted-foreground">
            {text[kind]}
          </p>
          <MultiChips
            label={text[kind]}
            options={data.filter((item) => item.kind === kind).map(({ id, name }) => ({ value: id, label: name }))}
            value={value}
            onValueChange={onValueChange}
          />
        </div>
      ))}
    </div>
  );
}

export function CategoryFilter({ search, currentMonth, onChange }: FilterProps) {
  const applied = search.categories ?? [];
  const { data } = useCategories();
  const [open, setOpen] = useState(false);
  const [categories, setCategories] = useState(applied);
  return (
    <>
      <FilterButton
        label={labelFor(applied, data)}
        active={applied.length > 0}
        onClick={() => {
          setCategories(applied);
          setOpen(true);
        }}
      />
      <FilterSheet
        open={open}
        onOpenChange={setOpen}
        title={text.transactionsPage.categoryTitle}
        filters={toFilters({ ...search, categories }, currentMonth)}
        onApply={() => onChange({ categories })}
        onClear={() => onChange({ categories: undefined })}
      >
        <CategoryChoices value={categories} onValueChange={setCategories} />
      </FilterSheet>
    </>
  );
}
