import { AppError, notFound } from "@/lib/errors";
import { cleanMaskedNumber } from "@/lib/masked-number";
import type { AccountsRepository, AccountValues } from "@/modules/accounts/accounts.repository";

const clean = (values: AccountValues): AccountValues => {
  const accountMasked = cleanMaskedNumber(values.accountMasked);
  const [bank, accountName] = [values.bank.trim(), values.accountName.trim()];
  if (!bank || !accountName) throw new AppError("invalid", "Bank and account name are required");
  return { bank, accountMasked, accountName };
};

export const createAccountsService = (repo: AccountsRepository) => {
  const list = repo.list;

  const create = (userId: string, values: AccountValues) => repo.create(userId, clean(values));

  const update = async (userId: string, id: string, values: AccountValues) => {
    const account = await repo.update(userId, id, clean(values));
    if (!account) throw notFound("Account");
    return account;
  };

  /** Old transactions keep the bank of a deleted account. */
  const remove = async (userId: string, id: string) => {
    if (!(await repo.remove(userId, id))) throw notFound("Account");
  };

  /** For an account named inside another request. */
  const requireOwn = async (userId: string, id: string) => {
    if (!(await repo.find(userId, id))) throw new AppError("invalid", "Unknown account");
  };

  return { list, create, update, remove, requireOwn };
};

export type AccountsService = ReturnType<typeof createAccountsService>;
