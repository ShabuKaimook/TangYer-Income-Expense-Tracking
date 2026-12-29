import { type Category, type CategoryLook, transferLook } from "@/lib/categories";
import { dayKey } from "@/lib/date";

export type TransactionType = "income" | "expense" | "transfer";

export type Transaction = {
  id: string;
  type: TransactionType;
  /** null for transfers. */
  category: Category | null;
  name: string;
  note: string | null;
  /** Always positive. The type decides the sign. */
  amountSatang: number;
  /** One of the user's own accounts. null means cash. */
  accountId: string | null;
  /** The bank of that account. null means cash. */
  bank: string | null;
  slipDate: string;
  createdAt: string;
  slipImageUrl: string | null;
};

/** What the add, edit and review forms send. */
export type TransactionInput = Pick<Transaction, "type" | "amountSatang" | "name" | "note" | "accountId" | "slipDate"> & {
  /** null for transfers. */
  categoryId: string | null;
};

export const lookOf = ({ category }: Pick<Transaction, "category">): CategoryLook => category ?? transferLook;

/** Transfers never count as income or expense. */
export const signedAmount = ({ type, amountSatang }: Pick<Transaction, "type" | "amountSatang">) =>
  type === "income" ? amountSatang : type === "expense" ? -amountSatang : 0;

export type TransactionDay = { key: string; date: string; netSatang: number; items: Transaction[] };

/** Groups by Bangkok day and keeps the order the API returned. */
export const groupByDay = (transactions: Transaction[]): TransactionDay[] => {
  const days = new Map<string, TransactionDay>();
  for (const item of transactions) {
    const key = dayKey(new Date(item.slipDate));
    const day = days.get(key) ?? { key, date: item.slipDate, netSatang: 0, items: [] };
    day.items.push(item);
    day.netSatang += signedAmount(item);
    days.set(key, day);
  }
  return [...days.values()];
};
