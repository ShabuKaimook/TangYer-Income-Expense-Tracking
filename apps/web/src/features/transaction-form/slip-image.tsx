import { Maximize2 } from "lucide-react";
import { useState } from "react";
import { Sheet } from "@/components/shared/sheet";
import { text } from "@/lib/text";

const t = text.transactionForm;

/** As tall as the amount and its label beside it. Tap to enlarge. */
export const SlipImage = ({ url }: { url: string }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t.enlargeSlip}
        aria-haspopup="dialog"
        className="relative h-22.5 w-20 shrink-0 overflow-hidden rounded-xl border border-input bg-card outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <img src={url} alt="" className="size-full object-cover object-top" />
        <span className="absolute right-1 bottom-1 flex size-6 items-center justify-center rounded-lg bg-secondary">
          <Maximize2 className="size-4" aria-hidden />
        </span>
      </button>
      <Sheet open={open} onOpenChange={setOpen} title={t.slipImage}>
        <img src={url} alt={t.slipImage} className="mx-auto w-full max-w-sm rounded-xl border" />
      </Sheet>
    </>
  );
};
