import { describe, expect, test } from "bun:test";
import { sampleCategories as c } from "@/dev/sample-data";
import { categoryRows } from "@/features/categories/rows";
import { parseCategoriesSearch } from "@/features/categories/search";

const categories = [c.food, c.transport, c.salary, c.fun, c.home, c.extra];
const totals = [
  { category: c.salary, amountSatang: 2_500_000 },
  { category: c.home, amountSatang: 873_900 },
  { category: c.transport, amountSatang: 197_300 },
];
const budget = {
  month: "2026-09",
  amountSatang: 2_000_000,
  categories: [
    { categoryId: "home", amountSatang: 800_000 },
    { categoryId: "fun", amountSatang: 0 },
  ],
};

describe("categoryRows", () => {
  test("lists every category of the kind, highest first, unused ones last in their usual order", () => {
    const rows = categoryRows("expense", { categories, totals, budget });
    expect(rows.map(({ category, amountSatang }) => [category.id, amountSatang])).toEqual([
      ["home", 873_900],
      ["transport", 197_300],
      ["food", 0],
      ["fun", 0],
    ]);
  });
  test("tells no budget apart from a budget of zero", () => {
    const rows = categoryRows("expense", { categories, totals, budget });
    expect(rows.map(({ budgetSatang }) => budgetSatang)).toEqual([800_000, null, null, 0]);
  });
  test("works when no budget was ever set", () => {
    const rows = categoryRows("expense", { categories, totals, budget: null });
    expect(rows.every(({ budgetSatang }) => budgetSatang === null)).toBe(true);
  });
  test("keeps income apart and does not change its input", () => {
    const before = structuredClone(categories);
    expect(categoryRows("income", { categories, totals }).map(({ category }) => category.id)).toEqual(["salary", "extra"]);
    expect(categories).toEqual(before);
  });
  test("is empty without categories", () => expect(categoryRows("income", { categories: [], totals })).toEqual([]));
});

test("only the income tab is kept in the URL", () => {
  expect(parseCategoriesSearch({ tab: "income" })).toEqual({ tab: "income" });
  expect(parseCategoriesSearch({ tab: "expense" })).toEqual({});
  expect(parseCategoriesSearch({ tab: 1 })).toEqual({});
});
