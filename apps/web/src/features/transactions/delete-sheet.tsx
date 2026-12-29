import { useRef } from "react";
import { Sheet } from "@/components/shared/sheet";
import { Button } from "@/components/ui/button";
import { AfterClose } from "@/features/transactions/after-close";
import { useDeleteTransaction } from "@/features/transactions/queries";
import { formatBaht } from "@/lib/money";
import { text } from "@/lib/text";
import { signedAmount, type Transaction } from "@/lib/transactions";

const describe = (transaction: Transaction) => {
  const { type, name, amountSatang, slipImageUrl } = transaction;
  const amount = type === "transfer" ? formatBaht(amountSatang) : formatBaht(signedAmount(transaction), "always");
  return text.transactionsPage.deleteText(`${name} ${amount}`, slipImageUrl !== null);
};

type DeleteSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Stays set while the sheet closes, so its text does not disappear. */
  transaction: Transaction | null;
  /** The row and its menu button are gone, so focus needs a new place. */
  onDeleted: () => void;
};

export const DeleteSheet = ({ open, onOpenChange, transaction, onDeleted }: DeleteSheetProps) => {
  const remove = useDeleteTransaction();
  // A ref, because a closing dialog keeps drawing with the props from before the delete finished.
  const deleted = useRef(false);
  const change = (next: boolean) => {
    if (!remove.isPending) onOpenChange(next);
  };
  const confirm = () => {
    if (!transaction) return;
    remove.mutate(transaction.id, {
      onSuccess: () => {
        deleted.current = true;
        onOpenChange(false);
      },
    });
  };
  return (
    <Sheet
      role="alertdialog"
      open={open}
      onOpenChange={change}
      title={text.transactionsPage.deleteTitle}
      description={transaction ? describe(transaction) : undefined}
      footer={
        <>
          <AfterClose
            run={() => {
              if (deleted.current) onDeleted();
              deleted.current = false;
              remove.reset();
            }}
          />
          <div className="flex flex-1 flex-col gap-3">
            {remove.isError && (
              <p role="alert" className="text-sm text-destructive">
                {text.transactionsPage.deleteError}
              </p>
            )}
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" disabled={remove.isPending} onClick={() => change(false)}>
                {text.cancel}
              </Button>
              <Button
                variant="destructive"
                className="flex-1"
                loading={remove.isPending}
                onClick={confirm}
              >
                {text.transactionsPage.deleteConfirm}
              </Button>
            </div>
          </div>
        </>
      }
    />
  );
};
