import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

const id = () =>
  text()
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());
const time = () => integer({ mode: "timestamp_ms" });
const createdAt = () =>
  time()
    .notNull()
    .default(sql`(unixepoch() * 1000)`);

export const users = sqliteTable("users", {
  id: id(),
  name: text().notNull(),
  email: text().notNull().unique(),
  createdAt: createdAt(),
});

const userId = () =>
  text()
    .notNull()
    .references(() => users.id);

export const accounts = sqliteTable(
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

export const categories = sqliteTable(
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
