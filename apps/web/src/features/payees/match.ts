import type { Payee } from "@/features/payees/types";
import type { CategoryKind } from "@/lib/categories";

/**
 * Ignores capitals, spaces, punctuation and Thai marks, so แมคโคร also finds แม็คโคร.
 * The marks are U+0E47 to U+0E4E.
 */
export const normalizeName = (name: string) =>
  name
    .normalize("NFC")
    .toLowerCase()
    .replace(/[\u0E47-\u0E4E]/g, "")
    .replace(/[^\p{L}\p{M}\p{N}]/gu, "");

/** The longest saved name inside this name, so "แมคโคร เฟรช" beats "แมคโคร". */
export const findPayee = (payees: readonly Payee[], name: string, kind: CategoryKind): Payee | null => {
  const typed = normalizeName(name);
  const length = (payee: Payee) => normalizeName(payee.name).length;
  const found = payees.filter((payee) => {
    const saved = normalizeName(payee.name);
    return payee.category.kind === kind && saved.length > 1 && typed.includes(saved);
  });
  return found.sort((a, b) => length(b) - length(a))[0] ?? null;
};
