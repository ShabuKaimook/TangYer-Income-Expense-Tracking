import type { TransactionInput } from "@/lib/transactions";

/** A slip that waits for the user. No transaction exists until it is confirmed. */
export type Slip = {
  id: string;
  imageUrl: string;
  createdAt: string;
  /** What the AI could not read. It never guesses. */
  missing: ("amount" | "date" | "type")[];
  draft: Omit<TransactionInput, "type" | "amountSatang" | "slipDate"> & {
    type: TransactionInput["type"] | null;
    amountSatang: number | null;
    slipDate: string | null;
  };
};
