import { AppError, notFound } from "@/lib/errors";
import type { AccountsRepository, AccountValues } from "@/modules/accounts/accounts.repository";

const MAX_DIGITS = 7;

const clean = (values: AccountValues): AccountValues => {
  const accountMasked = values.accountMasked.trim().toLowerCase();
  const digits = accountMasked.replace(/\D/g, "").length;
  // Slips show only a few digits. A full account number must never be stored.
  if (!/^[\dx-]+$/.test(accountMasked) || digits < 3 || digits > MAX_DIGITS)
    throw new AppError("invalid", `Use the masked number from a slip, with 3 to ${MAX_DIGITS} digits`);
  const [bank, accountName] = [values.bank.trim(), values.accountName.trim()];
  if (!bank || !accountName) throw new AppError("invalid", "Bank and account name are required");
  return { bank, accountMasked, accountName };
};

export const createAccountsService = (accounts: AccountsRepository) => ({
  list: accounts.list,
  create: (userId: string, values: AccountValues) => accounts.create(userId, clean(values)),
  update: async (userId: string, id: string, values: AccountValues) => {
    const account = await accounts.update(userId, id, clean(values));
    if (!account) throw notFound("Account");
    return account;
  },
  /** Old transactions keep the bank of a deleted account. */
  remove: async (userId: string, id: string) => {
    if (!(await accounts.remove(userId, id))) throw notFound("Account");
  },
  /** For an account named inside another request. */
  requireOwn: async (userId: string, id: string) => {
    if (!(await accounts.find(userId, id))) throw new AppError("invalid", "Unknown account");
  },
});

export type AccountsService = ReturnType<typeof createAccountsService>;
