/** Expense is the default tab, so it is never written in the URL. */
export type CategoriesSearch = { tab?: "income" };

export const parseCategoriesSearch = (search: Record<string, unknown>): CategoriesSearch =>
  search.tab === "income" ? { tab: "income" } : {};
