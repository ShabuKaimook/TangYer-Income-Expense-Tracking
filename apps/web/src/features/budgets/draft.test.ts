import { describe, expect, test } from "bun:test";
import { checkBudget, toBudget, toDraft } from "@/features/budgets/draft";

describe("checkBudget", () => {
  test("shows what is not assigned yet", () =>
    expect(checkBudget({ monthSatang: 1_000_050, categories: { food: 300_000, fun: null } })).toEqual({
      assignedSatang: 300_000,
      unassignedSatang: 700_050,
      problem: null,
    }));
  test("assigning everything is fine", () =>
    expect(checkBudget({ monthSatang: 500, categories: { food: 300, fun: 200 } })).toMatchObject({
      unassignedSatang: 0,
      problem: null,
    }));
  test("one satang too much is over", () =>
    expect(checkBudget({ monthSatang: 500, categories: { food: 300, fun: 201 } })).toMatchObject({
      unassignedSatang: -1,
      problem: "over",
    }));
  test("the month needs a budget above zero", () => {
    expect(checkBudget({ monthSatang: null, categories: {} }).problem).toBe("monthMissing");
    expect(checkBudget({ monthSatang: 0, categories: { food: 100 } }).problem).toBe("monthMissing");
  });
});

describe("toDraft", () => {
  test("starts empty the first time", () =>
    expect(toDraft(null, ["food"])).toEqual({ monthSatang: null, categories: { food: null } }));
  test("keeps only known categories", () => {
    const budget = {
      month: "2026-09",
      amountSatang: 900,
      categories: [
        { categoryId: "food", amountSatang: 400 },
        { categoryId: "gone", amountSatang: 500 },
      ],
    };
    expect(toDraft(budget, ["food", "fun"])).toEqual({ monthSatang: 900, categories: { food: 400, fun: null } });
  });
});

test("toBudget leaves out empty and zero categories", () =>
  expect(toBudget("2026-12", { monthSatang: 900, categories: { food: 400, fun: null, home: 0 } })).toEqual({
    month: "2026-12",
    amountSatang: 900,
    categories: [{ categoryId: "food", amountSatang: 400 }],
  }));
