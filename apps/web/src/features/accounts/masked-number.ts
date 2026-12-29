import { text } from "@/lib/text";

const t = text.settingsPage.accounts;

const MIN_DIGITS = 3;
/** Thai account numbers have 10 digits or more. Slips show 7 at most. */
const MAX_DIGITS = 7;

export const cleanMaskedNumber = (value: string) => value.trim().replace(/[X*•]/g, "x");

/** Returns what is wrong, or null. A full account number is never accepted. */
export const checkMaskedNumber = (value: string): string | null => {
  const clean = cleanMaskedNumber(value);
  if (!clean) return t.numberMissing;
  const digits = clean.replace(/\D/g, "").length;
  if (digits > MAX_DIGITS) return t.numberFull;
  if (!/^[\dx\s-]+$/.test(clean)) return t.numberCharacters;
  return digits < MIN_DIGITS ? t.numberShort : null;
};
