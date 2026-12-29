import { type FormEvent, type ReactNode, useId } from "react";
import { Sheet } from "@/components/shared/sheet";
import { Button } from "@/components/ui/button";
import { text } from "@/lib/text";

type FilterSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  valid?: boolean;
  onApply: () => void;
  onClear: () => void;
  children: ReactNode;
};

/** The shell of every filter: its choices, a clear button and a button that uses them. */
export const FilterSheet = ({ open, onOpenChange, title, valid = true, onApply, onClear, children }: FilterSheetProps) => {
  const formId = useId();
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
            {text.transactionsPage.show}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit}>
        {children}
      </form>
    </Sheet>
  );
};
