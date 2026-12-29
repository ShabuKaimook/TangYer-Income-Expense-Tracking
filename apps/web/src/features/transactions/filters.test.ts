import { describe, expect, test } from "bun:test";
import { amountLabel, cleanSearch, isNarrowed, isRangeValid, parseTransactionSearch } from "@/features/transactions/filters";

describe("cleanSearch", () => {
  test("drops defaults", () => {
    expect(cleanSearch({ month: "2026-12", categories: [], min: 0 }, "2026-12")).toEqual({});
  });
  test("keeps what is chosen, and survives the URL", () => {
    const search = { month: "2026-11", categories: ["food"], min: 100, max: 0 };
    expect(cleanSearch(search, "2026-12")).toEqual(search);
    expect(parseTransactionSearch(cleanSearch(search, "2026-12"))).toEqual(search);
  });
});

test("the month alone does not narrow the list", () => {
  expect(isNarrowed({ month: "2026-11" })).toBe(false);
  expect(isNarrowed({ categories: ["food"] })).toBe(true);
  expect(isNarrowed({ max: 0 })).toBe(true);
});

test("a range is wrong only when min is over max", () => {
  expect(isRangeValid(200, 100)).toBe(false);
  expect(isRangeValid(100, 100)).toBe(true);
  expect(isRangeValid(100, null)).toBe(true);
  expect(isRangeValid(null, 100)).toBe(true);
});

test("amountLabel", () => {
  expect(amountLabel({})).toBe("จำนวนเงิน");
  expect(amountLabel({ min: 10_000 })).toBe("฿100 ขึ้นไป");
  expect(amountLabel({ max: 50_000 })).toBe("ไม่เกิน ฿500");
  expect(amountLabel({ min: 10_000, max: 125_050 })).toBe("฿100–1,250.50");
});
