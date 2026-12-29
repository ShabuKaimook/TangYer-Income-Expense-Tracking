import { text } from "@/lib/text";

const t = text.settingsPage.user;

export const PASSWORD_MIN = 8;

/** Only catches typing mistakes. The API decides for real. */
export const checkEmail = (email: string, current: string): string | null => {
  const clean = email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return t.emailInvalid;
  return clean.toLowerCase() === current.toLowerCase() ? t.emailSame : null;
};

export type PasswordDraft = { current: string; next: string; confirm: string };

/** What is wrong with each field, or null. */
export const checkPasswords = ({ current, next, confirm }: PasswordDraft) => ({
  current: current ? null : t.currentMissing,
  next: [...next].length < PASSWORD_MIN ? t.passwordHint(PASSWORD_MIN) : null,
  confirm: confirm === next ? null : t.confirmDifferent,
});
