import { sql } from "drizzle-orm";
import {
  bigint,
  check,
  foreignKey,
  index,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

const id = () =>
  text()
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());
const time = () => timestamp({ withTimezone: true, precision: 3 });
/** Whole satang. A normal integer stops at about 21 million baht. */
const satang = () => bigint({ mode: "number" });
const createdAt = () =>
  time()
    .notNull()
    .defaultNow()
    .$defaultFn(() => new Date());

export const users = pgTable("users", {
  id: id(),
  name: text().notNull(),
  email: text().notNull().unique(),
  createdAt: createdAt(),
});

const userId = () =>
  text()
    .notNull()
    .references(() => users.id);

export const accounts = pgTable(
  "accounts",
  {
    id: id(),
    userId: userId(),
    bank: text().notNull(),
    accountMasked: text().notNull(),
    accountName: text().notNull(),
    /** Kept after a delete, so old transactions still know their bank. */
    deletedAt: time(),
    createdAt: createdAt(),
  },
  (table) => [index("accounts_user").on(table.userId)],
);

export const categories = pgTable(
  "categories",
  {
    id: id(),
    userId: userId(),
    kind: text({ enum: ["expense", "income"] }).notNull(),
    name: text().notNull(),
    icon: text().notNull(),
    color: text().notNull(),
    createdAt: createdAt(),
  },
  (table) => [uniqueIndex("categories_user_kind_name").on(table.userId, table.kind, sql`lower(${table.name})`)],
);

/** One uploaded image. A slip in review has no transaction until the user confirms it. */
export const slips = pgTable(
  "slips",
  {
    id: id(),
    userId: userId(),
    imageKey: text().notNull(),
    imageType: text().notNull(),
    imageHash: text().notNull(),
    status: text({ enum: ["needs_review", "done"] }).notNull(),
    createdAt: createdAt(),
  },
  (table) => [
    uniqueIndex("slips_user_hash").on(table.userId, table.imageHash),
    index("slips_user_status").on(table.userId, table.status, table.createdAt),
  ],
);

export const transactions = pgTable(
  "transactions",
  {
    id: id(),
    userId: userId(),
    type: text({ enum: ["expense", "income", "transfer"] }).notNull(),
    /** Always positive. The type decides the sign. */
    amountSatang: satang().notNull(),
    feeSatang: satang().notNull().default(0),
    /** null for transfers. */
    categoryId: text().references(() => categories.id),
    /** null means cash. */
    accountId: text().references(() => accounts.id),
    counterparty: text().notNull(),
    memo: text(),
    slipDate: time().notNull(),
    /** null when there is no image. */
    slipId: text().references(() => slips.id),
    createdAt: createdAt(),
    updatedAt: createdAt(),
  },
  (table) => [
    uniqueIndex("transactions_slip").on(table.slipId),
    index("transactions_user_date").on(table.userId, table.slipDate, table.id),
    index("transactions_user_category_date").on(table.userId, table.categoryId, table.slipDate),
    check("transactions_amount", sql`${table.amountSatang} > 0 AND ${table.feeSatang} >= 0`),
    check("transactions_category", sql`(${table.type} = 'transfer') = (${table.categoryId} IS NULL)`),
  ],
);

export const budgets = pgTable(
  "budgets",
  {
    userId: userId(),
    /** `2026-12`. It stays in use until a later month has its own. */
    month: text().notNull(),
    amountSatang: satang().notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.month] })],
);

export const categoryBudgets = pgTable(
  "category_budgets",
  {
    userId: userId(),
    month: text().notNull(),
    categoryId: text()
      .notNull()
      .references(() => categories.id),
    amountSatang: satang().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.month, table.categoryId] }),
    foreignKey({ columns: [table.userId, table.month], foreignColumns: [budgets.userId, budgets.month] }).onDelete(
      "cascade",
    ),
  ],
);

/** Who the user often pays or gets money from, and the category it always belongs to. */
export const payees = pgTable(
  "payees",
  {
    id: id(),
    userId: userId(),
    name: text().notNull(),
    /** Only the digits a slip shows. null when the name is enough. */
    accountMasked: text(),
    categoryId: text()
      .notNull()
      .references(() => categories.id),
    /** Same as the category's, which never changes. One person can be both income and expense. */
    kind: text({ enum: ["expense", "income"] }).notNull(),
    createdAt: createdAt(),
  },
  (table) => [uniqueIndex("payees_user_kind_name").on(table.userId, table.kind, sql`lower(${table.name})`)],
);
