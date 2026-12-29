import { AppError } from "@/lib/errors";

const MIN_DIGITS = 3;
const MAX_DIGITS = 7;

/** Slips show only a few digits. A full account number must never be stored. */
export const cleanMaskedNumber = (value: string) => {
  const masked = value.trim().toLowerCase();
  const digits = masked.replace(/\D/g, "").length;
  if (!/^[\dx-]+$/.test(masked) || digits < MIN_DIGITS || digits > MAX_DIGITS)
    throw new AppError("invalid", `Use the masked number from a slip, with ${MIN_DIGITS} to ${MAX_DIGITS} digits`);
  return masked;
};
