import { expect, test } from "bun:test";
import { parseSummarySearch, periodDays, readSummarySearch, visibleBar } from "@/features/analytics/period";
import { weeksOfMonth } from "@/lib/date";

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

test("the chosen bar stays while the chart has it, and the newest one is not in the future", () => {
  const now = new Date("2026-12-16T12:00:00+07:00");
  const months = [{ key: "2026-11" }, { key: "2026-12" }];
  expect(visibleBar(months, null, now)).toBe("2026-12");
  expect(visibleBar(months, "2026-11", now)).toBe("2026-11");
  expect(visibleBar(months, "2026-01", now)).toBe("2026-12");
  expect(visibleBar(weeksOfMonth("2026-12"), "2026-11", now)).toBe("2026-12-15");
  expect(visibleBar([], null, now)).toBeNull();
});

test("a month has 4 or 5 weeks", () => {
  expect(weeksOfMonth("2027-02").map(({ from, to }) => [from, to])).toEqual([[1, 7], [8, 14], [15, 21], [22, 28]]);
  expect(weeksOfMonth("2028-02").at(-1)).toEqual({ from: 29, to: 29, key: "2028-02-29" });
  expect(weeksOfMonth("2026-12").at(-1)).toEqual({ from: 29, to: 31, key: "2026-12-29" });
});
