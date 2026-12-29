import { ImageOff } from "lucide-react";
import { useState } from "react";
import { Sheet } from "@/components/shared/sheet";
import { StateMessage } from "@/components/shared/states";
import { text } from "@/lib/text";
import type { Transaction } from "@/lib/transactions";

const SlipImage = ({ url, name }: { url: string; name: string }) => {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <StateMessage
        tone="error"
        icon={ImageOff}
        title={text.transactionsPage.slipError}
        description={text.transactionsPage.slipErrorHint}
      />
    );
  }
  return (
    <img
      src={url}
      alt={text.transactionsPage.slipOf(name)}
      onError={() => setFailed(true)}
      className="mx-auto min-h-64 w-full max-w-sm rounded-xl border bg-background object-contain"
    />
  );
};

type SlipSheetProps = { open: boolean; onOpenChange: (open: boolean) => void; transaction: Transaction | null };

export const SlipSheet = ({ open, onOpenChange, transaction }: SlipSheetProps) => {
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={text.transactionsPage.slip}>
      {transaction?.slipImageUrl && <SlipImage url={transaction.slipImageUrl} name={transaction.name} />}
    </Sheet>
  );
};
