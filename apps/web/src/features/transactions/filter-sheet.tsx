import { type FormEvent, type ReactNode, useId } from "react";
import { Sheet } from "@/components/shared/sheet";
import { Button } from "@/components/ui/button";
import { useTransactionCount } from "@/features/transactions/queries";
import type { TransactionFilters } from "@/features/transactions/types";
import { text } from "@/lib/text";

type FilterSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  /** The draft, to show how many match before it is used. */
  filters: TransactionFilters;
  valid?: boolean;
  onApply: () => void;
  onClear: () => void;
  children: ReactNode;
};

/** The shell of every filter: its choices, a clear button, and a button that says how many match. */
export function FilterSheet({ open, onOpenChange, title, filters, valid = true, onApply, onClear, children }: FilterSheetProps) {
  const formId = useId();
  const count = useTransactionCount(filters, open && valid);
  const finish = (action: () => void) => {
    action();
    onOpenChange(false);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (valid) finish(onApply);
  };
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      footer={
        <>
          <Button variant="outline" onClick={() => finish(onClear)}>
            {text.transactionsPage.clear}
          </Button>
          <Button type="submit" form={formId} disabled={!valid} className="flex-1">
            {/* The number is a help, so the filter still works when it cannot load. */}
            {valid && count.data !== undefined ? text.transactionsPage.showCount(count.data) : text.transactionsPage.show}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit}>
        {children}
      </form>
    </Sheet>
  );
}
