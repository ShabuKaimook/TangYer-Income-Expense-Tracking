import { type RefObject, useEffect } from "react";
import { Sheet } from "@/components/shared/sheet";
import { Button } from "@/components/ui/button";
import { SaveError } from "@/features/settings/messages";
import { SaveButton } from "@/features/settings/save-button";
import { text } from "@/lib/text";

/** The button that opened the sheet is gone after a delete, so focus would be lost without this. */
function FocusWhenClosed({ target }: { target: RefObject<HTMLElement | null> }) {
  useEffect(
    () => () => {
      setTimeout(() => {
        if (document.activeElement === document.body) target.current?.focus();
      });
    },
    [target],
  );
  return null;
}

type ConfirmSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  action: string;
  onConfirm: () => void;
  pending: boolean;
  error?: string;
  /** Gets focus when the thing that opened the sheet no longer exists. */
  focusAfter: RefObject<HTMLElement | null>;
};

export function ConfirmSheet({ action, onConfirm, pending, error, focusAfter, ...sheet }: ConfirmSheetProps) {
  return (
    <Sheet
      {...sheet}
      role="alertdialog"
      footer={
        <>
          <Button variant="outline" className="flex-1" onClick={() => sheet.onOpenChange(false)}>
            {text.cancel}
          </Button>
          <SaveButton variant="destructive" className="flex-1" onClick={onConfirm} loading={pending}>
            {action}
          </SaveButton>
        </>
      }
    >
      <FocusWhenClosed target={focusAfter} />
      {error && <SaveError>{error}</SaveError>}
    </Sheet>
  );
}
