import { AppError, notFound } from "@/lib/errors";
import type { AccountsService } from "@/modules/accounts/accounts.service";
import type { CategoriesService } from "@/modules/categories/categories.service";
import { decodeCursor, encodeCursor } from "@/modules/transactions/cursor";
import type {
  TransactionFilters,
  TransactionsRepository,
  TransactionValues,
} from "@/modules/transactions/transactions.repository";

/** The phone's clock can be a little ahead of the server's. */
const CLOCK_SKEW_MS = 5 * 60 * 1000;

type Needs = {
  transactions: TransactionsRepository;
  accounts: Pick<AccountsService, "requireOwn">;
  categories: Pick<CategoriesService, "requireOwn">;
};

export const createTransactionsService = ({ transactions, accounts, categories }: Needs) => {
  const get = async (userId: string, id: string) => {
    const transaction = await transactions.find(userId, id);
    if (!transaction) throw notFound("Transaction");
    return transaction;
  };

  /** `keptAccountId` can stay on an edit, even when that account was deleted since. */
  const check = async (
    userId: string,
    values: TransactionValues,
    keptAccountId?: string | null,
  ): Promise<TransactionValues> => {
    const name = values.name.trim();
    if (!name) throw new AppError("invalid", "The name is required");
    if (values.slipDate.getTime() > Date.now() + CLOCK_SKEW_MS)
      throw new AppError("invalid", "The date is in the future");
    if (values.type === "transfer") {
      if (values.categoryId !== null) throw new AppError("invalid", "A transfer has no category");
    } else {
      if (values.categoryId === null) throw new AppError("invalid", "The category is required");
      await categories.requireOwn(userId, values.categoryId, values.type);
    }
    if (values.accountId !== null && values.accountId !== keptAccountId)
      await accounts.requireOwn(userId, values.accountId);
    return { ...values, name, note: values.note?.trim() || null };
  };

  const list = async (userId: string, filters: TransactionFilters, cursor: string | undefined, limit: number) => {
    const after = cursor === undefined ? null : decodeCursor(cursor);
    // One more than asked, to know if there is a next page.
    const [rows, total] = await Promise.all([
      transactions.page(userId, filters, after, limit + 1),
      transactions.count(userId, filters),
    ]);
    const items = rows.slice(0, limit);
    const [first, last] = [items[0], items.at(-1)];
    const days = first && last ? await transactions.dayNets(userId, filters, last.slipDate, first.slipDate) : [];
    return {
      items,
      total,
      nextCursor: last && rows.length > limit ? encodeCursor(last) : null,
      dayNets: Object.fromEntries(days.map(({ day, netSatang }) => [day, netSatang])),
    };
  };

  const create = async (userId: string, values: TransactionValues) =>
    get(userId, await transactions.create(userId, await check(userId, values)));

  const update = async (userId: string, id: string, values: TransactionValues) => {
    const current = await get(userId, id);
    await transactions.update(userId, id, await check(userId, values, current.accountId));
    return get(userId, id);
  };

  const remove = async (userId: string, id: string) => {
    if (!(await transactions.remove(userId, id))) throw notFound("Transaction");
  };

  return { list, get, create, update, remove };
};

export type TransactionsService = ReturnType<typeof createTransactionsService>;
