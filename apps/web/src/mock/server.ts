import type { Account } from "@/features/accounts/types";
import type { MonthTotals, Period, PeriodTotals } from "@/features/analytics/types";
import type { Budget } from "@/features/budgets/types";
import type { Payee, PayeeInput } from "@/features/payees/types";
import type { Slip } from "@/features/slips/types";
import type { NewToken, Token, TokenScope } from "@/features/tokens/types";
import type { TransactionFilters, TransactionPage } from "@/features/transactions/types";
import type { User } from "@/features/user/types";
import { env } from "@/env";
import { slipImage } from "@/dev/sample-data";
import { type Category, type CategoryKind, checkCategoryName } from "@/lib/categories";
import { dayKey, formatDayLabel, formatMonth, formatMonthName, formatWeekday, monthKey, recentMonths, weeksOfMonth } from "@/lib/date";
import { signedAmount, type Transaction, type TransactionInput } from "@/lib/transactions";
import { createData } from "@/mock/data";

/**
 * Stands in for the Elysia API until phase 1 is built. Everything is kept in memory and resets on reload.
 * Only `features/<name>/queries.ts` may import this. Each function here becomes one HTTP call later.
 */
export class ApiError extends Error {
  constructor(
    readonly code: "not_found" | "invalid" | "failed",
    message: string = code,
  ) {
    super(message);
  }
}

const data = createData(new Date());
const failing = new Set<string>();
let nextId = 1;
const newId = (prefix: string) => `${prefix}-new-${nextId++}`;

/** In the browser console while developing: `mock.fail("transactions.list")`, `mock.fix()`, `mock.clear("transactions")`. */
export const mockControl = {
  fail: (name: string) => failing.add(name),
  fix: () => failing.clear(),
  clear: (name: "transactions" | "budgets" | "slips" | "tokens" | "accounts" | "payees") => {
    data[name].length = 0;
  },
};
if (env.isDev && typeof window !== "undefined") Object.assign(window, { mock: mockControl });

const answer = async <T>(name: string, make: () => T, delay = 250): Promise<T> => {
  await new Promise((resolve) => setTimeout(resolve, delay));
  if (failing.has(name)) throw new ApiError("failed");
  return structuredClone(make());
};

const find = <T extends { id: string }>(items: T[], id: string): T => {
  const item = items.find((entry) => entry.id === id);
  if (!item) throw new ApiError("not_found");
  return item;
};

const removeFrom = <T extends { id: string }>(items: T[], id: string) => {
  items.splice(items.indexOf(find(items, id)), 1);
};

// Transactions

type Position = Pick<Transaction, "slipDate" | "id">;
const dayOf = ({ slipDate }: Position) => dayKey(new Date(slipDate));
const newestFirst = (a: Position, b: Position) =>
  Date.parse(b.slipDate) - Date.parse(a.slipDate) || b.id.localeCompare(a.id);

const matches = ({ month, categoryIds, minSatang, maxSatang }: TransactionFilters) => (item: Transaction) =>
  (!month || monthKey(new Date(item.slipDate)) === month) &&
  (!categoryIds?.length || (item.category !== null && categoryIds.includes(item.category.id))) &&
  (minSatang === undefined || item.amountSatang >= minSatang) &&
  (maxSatang === undefined || item.amountSatang <= maxSatang);

const fromInput = (input: TransactionInput) => {
  const { categoryId, ...rest } = input;
  if (!Number.isInteger(input.amountSatang) || input.amountSatang <= 0) throw new ApiError("invalid");
  if (input.type !== "transfer" && categoryId === null) throw new ApiError("invalid");
  const category = input.type === "transfer" || categoryId === null ? null : find(data.categories, categoryId);
  if (category && category.kind !== input.type) throw new ApiError("invalid");
  return { ...rest, category, bank: input.accountId ? find(data.accounts, input.accountId).bank : null };
};

const insert = (input: TransactionInput, slipImageUrl: string | null) => {
  const item: Transaction = { ...fromInput(input), id: newId("t"), createdAt: new Date().toISOString(), slipImageUrl };
  data.transactions.push(item);
  return item;
};

export const transactions = {
  list: (filters: TransactionFilters, cursor: string | null, limit = 30) =>
    answer("transactions.list", (): TransactionPage => {
      const all = data.transactions.filter(matches(filters)).sort(newestFirst);
      // The cursor holds a position, not a row, so paging still works when that row was edited or deleted.
      const [slipDate = "", id = ""] = cursor?.split("|") ?? [];
      const rest = cursor ? all.filter((item) => newestFirst(item, { slipDate, id }) > 0) : all;
      const items = rest.slice(0, limit);
      const last = items.at(-1);
      const dayNets: Record<string, number> = {};
      const shown = new Set(items.map(dayOf));
      for (const item of all) {
        const day = dayOf(item);
        if (shown.has(day)) dayNets[day] = (dayNets[day] ?? 0) + signedAmount(item);
      }
      return { items, total: all.length, nextCursor: last && rest.length > limit ? `${last.slipDate}|${last.id}` : null, dayNets };
    }),
  get: (id: string) => answer("transactions.get", () => find(data.transactions, id)),
  /** The image is optional and is only kept. The AI does not read it, because the person typed the details. */
  create: (input: TransactionInput, image: File | null = null) =>
    answer("transactions.create", () => insert(input, image && URL.createObjectURL(image))),
  update: (id: string, input: TransactionInput) =>
    answer("transactions.update", () => Object.assign(find(data.transactions, id), fromInput(input))),
  remove: (id: string) => answer("transactions.remove", () => removeFrom(data.transactions, id)),
};

// Categories

const checked = (input: Omit<Category, "id">, ownId?: string) => {
  if (checkCategoryName(input.name, input.kind, data.categories, ownId)) throw new ApiError("invalid");
  return input;
};

export const categories = {
  list: () => answer("categories.list", () => data.categories),
  create: (input: Omit<Category, "id">) =>
    answer("categories.create", () => {
      const item = { ...checked(input), id: newId("c") };
      data.categories.push(item);
      return item;
    }),
  update: (id: string, input: Omit<Category, "id">) =>
    answer("categories.update", () => {
      const item = Object.assign(find(data.categories, id), checked(input, id));
      for (const entry of data.transactions) if (entry.category?.id === id) entry.category = item;
      return item;
    }),
};

// Budgets

const budgetFor = (month: string) =>
  data.budgets.filter((entry) => entry.month <= month).sort((a, b) => b.month.localeCompare(a.month))[0] ?? null;

export const budgets = {
  /** A month without its own budget uses the most recent earlier one. */
  get: (month: string) => answer("budgets.get", (): Budget | null => budgetFor(month)),
  put: (budget: Budget) =>
    answer("budgets.put", () => {
      const assigned = budget.categories.reduce((sum, entry) => sum + entry.amountSatang, 0);
      if (budget.amountSatang <= 0 || assigned > budget.amountSatang) throw new ApiError("invalid");
      const index = data.budgets.findIndex(({ month }) => month === budget.month);
      if (index >= 0) data.budgets[index] = budget;
      else data.budgets.push(budget);
      return budget;
    }),
};

// Analytics

const sum = (items: Transaction[], kind: CategoryKind) =>
  items.reduce((total, item) => (item.type === kind ? total + item.amountSatang : total), 0);

const totalsOf = (items: Transaction[]) => {
  const byCategory = new Map<string, { category: Category; amountSatang: number }>();
  for (const { category, amountSatang } of items) {
    if (!category) continue;
    const entry = byCategory.get(category.id) ?? { category, amountSatang: 0 };
    entry.amountSatang += amountSatang;
    byCategory.set(category.id, entry);
  }
  const incomeSatang = sum(items, "income");
  const expenseSatang = sum(items, "expense");
  return {
    incomeSatang,
    expenseSatang,
    netSatang: incomeSatang - expenseSatang,
    categories: [...byCategory.values()].sort((a, b) => b.amountSatang - a.amountSatang),
  };
};

const inMonth = (month: string) => data.transactions.filter(({ slipDate }) => monthKey(new Date(slipDate)) === month);
/** Both days included. */
const onDays = (from: string, to: string) =>
  data.transactions.filter(({ slipDate }) => {
    const day = dayKey(new Date(slipDate));
    return day >= from && day <= to;
  });
const monthCounts = { "6m": 6, "12m": 12 } as const;

export const analytics = {
  month: (month: string) => answer("analytics.month", (): MonthTotals => ({ month, ...totalsOf(inMonth(month)) })),
  period: (period: Period) =>
    answer("analytics.period", (): PeriodTotals => {
      const now = new Date();
      const bar = (key: string, label: string, name: string, items: Transaction[]) => ({
        items,
        bar: { key, label, name, incomeSatang: sum(items, "income"), expenseSatang: sum(items, "expense") },
      });
      const groups =
        period === "7d"
          ? Array.from({ length: 7 }, (_, index) => {
              const date = new Date(now.getTime() - (6 - index) * 86_400_000);
              const key = dayKey(date);
              return bar(key, formatWeekday(key), formatDayLabel(date.toISOString(), now), onDays(key, key));
            })
          : period === "1m"
            ? weeksOfMonth(monthKey(now)).map(({ key, from, to }) => {
                const month = monthKey(now);
                const label = `${from}-${to}`;
                return bar(key, label, `${label} ${formatMonthName(month)}`, onDays(key, `${month}-${to.toString().padStart(2, "0")}`));
              })
            : recentMonths(now, monthCounts[period])
                .reverse()
                .map((month) => bar(month, formatMonthName(month), formatMonth(month), inMonth(month)));
      return { period, ...totalsOf(groups.flatMap(({ items }) => items)), bars: groups.map((group) => group.bar) };
    }),
};

// Bank accounts

export const accounts = {
  list: () => answer("accounts.list", () => data.accounts),
  create: (input: Omit<Account, "id">) =>
    answer("accounts.create", () => {
      const item = { ...input, id: newId("a") };
      data.accounts.push(item);
      return item;
    }),
  update: (id: string, input: Omit<Account, "id">) =>
    answer("accounts.update", () => {
      const item = Object.assign(find(data.accounts, id), input);
      for (const entry of data.transactions) if (entry.accountId === id) entry.bank = item.bank;
      return item;
    }),
  /** Old transactions keep the name of the bank. */
  remove: (id: string) => answer("accounts.remove", () => removeFrom(data.accounts, id)),
};

// Saved names

const toPayee = ({ categoryId, ...rest }: (typeof data.payees)[number]): Payee => ({
  ...rest,
  category: find(data.categories, categoryId),
});

export const payees = {
  list: () =>
    answer("payees.list", () => data.payees.map(toPayee).sort((a, b) => a.name.localeCompare(b.name, "th"))),
  create: (input: PayeeInput) =>
    answer("payees.create", () => {
      const item = { ...input, id: newId("p") };
      data.payees.push(item);
      return toPayee(item);
    }),
  update: (id: string, input: PayeeInput) =>
    answer("payees.update", () => toPayee(Object.assign(find(data.payees, id), input))),
  remove: (id: string) => answer("payees.remove", () => removeFrom(data.payees, id)),
};

// Slips

export const slips = {
  /** Oldest first, so the first one in is the first one fixed. */
  needsReview: () =>
    answer("slips.needsReview", () => data.slips.toSorted((a, b) => a.createdAt.localeCompare(b.createdAt))),
  /** There is no AI here, so every upload goes to review with nothing filled in. */
  upload: (file: File) =>
    answer(
      "slips.upload",
      () => {
        const slip: Slip = {
          id: newId("s"),
          imageUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : slipImage,
          createdAt: new Date().toISOString(),
          missing: ["amount", "date", "type"],
          draft: { type: null, amountSatang: null, name: "", note: null, accountId: null, categoryId: null, slipDate: null },
        };
        data.slips.push(slip);
        return { status: "needs_review" as const, slipId: slip.id };
      },
      1500,
    ),
  confirm: (id: string, input: TransactionInput) =>
    answer("slips.confirm", () => {
      const item = insert(input, find(data.slips, id).imageUrl);
      removeFrom(data.slips, id);
      return item;
    }),
};

// Tokens

export const tokens = {
  list: () => answer("tokens.list", (): Token[] => data.tokens),
  /** The secret is returned once and never again. */
  create: (name: string, scope: TokenScope) =>
    answer("tokens.create", (): NewToken => {
      const token: Token = { id: newId("k"), name, scope, createdAt: new Date().toISOString(), lastUsedAt: null };
      data.tokens.push(token);
      return { token, secret: `sample_${scope}_${crypto.randomUUID().replaceAll("-", "")}` };
    }),
  revoke: (id: string) => answer("tokens.revoke", () => removeFrom(data.tokens, id)),
};

// User

export const user = {
  get: () => answer("user.get", (): User => data.user),
  updateEmail: (email: string) => answer("user.updateEmail", () => Object.assign(data.user, { email })),
  updatePassword: (_current: string, _next: string) => answer("user.updatePassword", () => null),
};
