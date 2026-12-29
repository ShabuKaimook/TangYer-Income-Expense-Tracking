import type { Account } from "@/features/accounts/types";
import type { Slip } from "@/features/slips/types";
import type { Category } from "@/lib/categories";
import { dayKey, fromDateInputs, toDateInput, toTimeInput } from "@/lib/date";
import { text } from "@/lib/text";
import type { Transaction, TransactionInput, TransactionType } from "@/lib/transactions";

const t = text.transactionForm;

/** The account choice for cash. An empty choice means nothing is picked yet. */
export const CASH = "cash";

/** What is on screen. Anything can still be empty. */
export type Draft = {
  type: TransactionType | null;
  amountSatang: number | null;
  name: string;
  categoryId: string | null;
  /** Values of the native inputs, in Bangkok time. */
  date: string;
  time: string;
  account: string;
  note: string;
};

/** In the order they appear, so the first one with an error gets focus. */
export const fieldOrder = ["type", "amount", "name", "category", "date", "time", "account"] as const;
export type FieldName = (typeof fieldOrder)[number];
export type DraftErrors = Partial<Record<FieldName, string>>;

type Accounts = readonly Pick<Account, "id">[];
type Categories = readonly Pick<Category, "id" | "kind">[];

const keepAccount = (id: string | null, accounts: Accounts) => (accounts.some((item) => item.id === id) && id) || "";

/** Clears a category that does not belong to the type. */
export const changeType = (draft: Draft, type: TransactionType | null, categories: Categories): Draft => {
  const fits = categories.some(({ id, kind }) => id === draft.categoryId && kind === type);
  return { ...draft, type, categoryId: fits ? draft.categoryId : null };
};

export const emptyDraft = (now: Date): Draft => ({
  type: "expense",
  amountSatang: null,
  name: "",
  categoryId: null,
  date: toDateInput(now.toISOString()),
  time: toTimeInput(now.toISOString()),
  account: CASH,
  note: "",
});

/** The bank name of an account that no longer exists, or null. The bank stays on old transactions. */
export const deletedBank = ({ accountId, bank }: Pick<Transaction, "accountId" | "bank">, accounts: Accounts) =>
  bank !== null && !keepAccount(accountId, accounts) ? bank : null;

export const draftFromTransaction = (item: Transaction, accounts: Accounts): Draft => ({
  type: item.type,
  amountSatang: item.amountSatang,
  name: item.name,
  categoryId: item.category?.id ?? null,
  date: toDateInput(item.slipDate),
  time: toTimeInput(item.slipDate),
  account: item.bank === null ? CASH : keepAccount(item.accountId, accounts),
  note: item.note ?? "",
});

/** What the AI could not read stays empty. A slip is never cash, so an unknown account stays empty too. */
export const draftFromSlip = ({ draft }: Slip, accounts: Accounts, categories: Categories): Draft =>
  changeType(
    {
      type: draft.type,
      amountSatang: draft.amountSatang,
      name: draft.name,
      categoryId: draft.categoryId,
      date: draft.slipDate ? toDateInput(draft.slipDate) : "",
      time: draft.slipDate ? toTimeInput(draft.slipDate) : "",
      account: keepAccount(draft.accountId, accounts),
      note: draft.note ?? "",
    },
    draft.type,
    categories,
  );

const checkWhen = ({ date, time }: Draft, now: Date): DraftErrors => {
  if (date > dayKey(now)) return { date: t.dateInFuture, ...(!time && { time: t.timeMissing }) };
  if (!date || !time) return { ...(!date && { date: t.dateMissing }), ...(!time && { time: t.timeMissing }) };
  return new Date(fromDateInputs(date, time)) > now ? { time: t.timeInFuture } : {};
};

/** Either everything that is wrong, or the input to save. */
export const readDraft = (
  draft: Draft,
  now: Date,
): { input: TransactionInput; errors: DraftErrors } | { input: null; errors: DraftErrors } => {
  const { type, amountSatang, categoryId, account } = draft;
  const name = draft.name.trim();
  // Without a type there are no categories to pick from, so only the type is reported.
  const needsCategory = type !== null && type !== "transfer";
  const errors: DraftErrors = {
    ...(!type && { type: t.typeMissing }),
    ...(!amountSatang && { amount: t.amountMissing }),
    ...(!name && { name: t.nameMissing }),
    ...(needsCategory && !categoryId && { category: t.categoryMissing }),
    ...checkWhen(draft, now),
    ...(!account && { account: t.accountMissing }),
  };
  if (!type || !amountSatang || Object.keys(errors).length > 0) return { input: null, errors };
  return {
    errors,
    input: {
      type,
      amountSatang,
      name,
      categoryId: needsCategory ? categoryId : null,
      slipDate: fromDateInputs(draft.date, draft.time),
      accountId: account === CASH ? null : account,
      note: draft.note.trim() || null,
    },
  };
};
