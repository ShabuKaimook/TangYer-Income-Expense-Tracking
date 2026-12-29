import { findPayee } from "@/features/payees/match";
import type { Payee } from "@/features/payees/types";
import type { Draft } from "@/features/transaction-form/draft";

export type Filled = {
  draft: Draft;
  /** The saved name that chose the category. null when the person chose it, or nobody did. */
  filledBy: Payee | null;
};

const search = (payees: readonly Payee[], { name, type }: Draft, typeLocked: boolean) => {
  if (type === "transfer") return null;
  const expense = findPayee(payees, name, "expense");
  const income = findPayee(payees, name, "income");
  if (type) return (type === "expense" ? expense : income) ?? (typeLocked ? null : (expense ?? income));
  // Saved as both, and the type is not known: never guess.
  return expense && income ? null : (expense ?? income);
};

/**
 * Picks the type and category of a saved name.
 * It never replaces a category the person chose, or a type when it is locked.
 */
export const autoFill = ({ draft, filledBy }: Filled, payees: readonly Payee[], typeLocked: boolean): Filled => {
  if (draft.categoryId !== null && !filledBy) return { draft, filledBy };
  const payee = search(payees, draft, typeLocked);
  if (payee) return { draft: { ...draft, type: payee.category.kind, categoryId: payee.category.id }, filledBy: payee };
  // The name no longer matches, so what it filled in goes too.
  return { draft: filledBy ? { ...draft, categoryId: null } : draft, filledBy: null };
};
