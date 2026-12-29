import { expect, test } from "bun:test";
import { parseSummarySearch, periodDays, readSummarySearch, visibleMonth } from "@/features/analytics/period";

test("the URL leaves out defaults and invalid values", () => {
  expect(parseSummarySearch({ period: "6m", type: "expense" })).toEqual({});
  expect(parseSummarySearch({ period: "2y", type: 3 })).toEqual({});
  expect(parseSummarySearch({ period: "12m", type: "income" })).toEqual({ period: "12m", type: "income" });
  expect(readSummarySearch({})).toEqual({ period: "6m", type: "expense" });
});

test("a period covers whole days in Bangkok", () => {
  // 01:00 on 1 January in Bangkok is still December in UTC.
  const now = new Date("2026-12-31T18:00:00Z");
  expect(periodDays("7d", now)).toEqual({ from: "2026-12-26", to: "2027-01-01" });
  expect(periodDays("1m", now)).toEqual({ from: "2027-01-01", to: "2027-01-01" });
  expect(periodDays("6m", now)).toEqual({ from: "2026-08-01", to: "2027-01-01" });
  expect(periodDays("12m", now)).toEqual({ from: "2026-02-01", to: "2027-01-01" });
});

test("the chosen month stays while the chart has it", () => {
  const months = [{ month: "2026-11" }, { month: "2026-12" }];
  expect(visibleMonth(months, null)).toBe("2026-12");
  expect(visibleMonth(months, "2026-11")).toBe("2026-11");
  expect(visibleMonth(months, "2026-01")).toBe("2026-12");
  expect(visibleMonth([], "2026-01")).toBeNull();
});
