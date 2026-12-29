import { expect, test } from "bun:test";
import { parseTransactionSearch } from "@/features/transactions/filters";
import { formatMonth, fromDateInputs, monthKey, shiftMonth, toDateInput, toTimeInput } from "@/lib/date";
import { analytics, budgets, slips, transactions } from "@/mock/server";

const month = monthKey(new Date());

test("pages through a month without repeats or gaps", async () => {
  const seen: string[] = [];
  let cursor: string | null = null;
  let total = 0;
  do {
    const page = await transactions.list({ month: shiftMonth(month, -1) }, cursor);
    seen.push(...page.items.map(({ id }) => id));
    total = page.total;
    cursor = page.nextCursor;
  } while (cursor);
  expect(total).toBeGreaterThan(30);
  expect(new Set(seen).size).toBe(total);
  expect(seen).toHaveLength(total);
});

test("totals follow an edit, and transfers never count", async () => {
  const before = await analytics.month(month);
  const input = { type: "expense", amountSatang: 1000, name: "x", note: null, accountId: null, categoryId: "food", slipDate: new Date().toISOString() } as const;
  const { id } = await transactions.create(input);
  expect((await analytics.month(month)).expenseSatang).toBe(before.expenseSatang + 1000);
  await transactions.update(id, { ...input, type: "transfer", categoryId: null });
  expect((await analytics.month(month)).expenseSatang).toBe(before.expenseSatang);
});

test("a month uses the latest earlier budget, and categories cannot go over it", async () => {
  expect((await budgets.get(month))?.amountSatang).toBe(2_000_000);
  expect(await budgets.get(shiftMonth(month, -12))).toBeNull();
  expect(budgets.put({ month, amountSatang: 100, categories: [{ categoryId: "food", amountSatang: 101 }] })).rejects.toThrow();
});

test("a slip counts only after it is confirmed", async () => {
  const [slip] = await slips.needsReview();
  const before = await analytics.month(month);
  await slips.confirm(slip!.id, { type: "expense", amountSatang: 500, name: "x", note: null, accountId: null, categoryId: "food", slipDate: new Date().toISOString() });
  expect((await analytics.month(month)).expenseSatang).toBe(before.expenseSatang + 500);
  expect(await slips.needsReview()).toHaveLength(1);
});

test("drops invalid filters from the URL", () => {
  expect(parseTransactionSearch({ month: "2026-13", categories: "food", min: -1, max: "9" })).toEqual({});
  expect(parseTransactionSearch({ month: "2026-12", categories: ["food"], min: 0 })).toEqual({ month: "2026-12", categories: ["food"], min: 0 });
});

test("months and inputs use Bangkok time", () => {
  expect(monthKey(new Date("2026-12-31T17:30:00Z"))).toBe("2027-01");
  expect(shiftMonth("2027-01", -1)).toBe("2026-12");
  expect(formatMonth("2026-12")).toBe("ธ.ค. 2569");
  const iso = fromDateInputs("2027-01-01", "00:30");
  expect([toDateInput(iso), toTimeInput(iso)]).toEqual(["2027-01-01", "00:30"]);
});

test("the bars add up to the period's totals", async () => {
  const count = { "7d": [7], "1m": [4, 5], "6m": [6], "12m": [12] } as const;
  for (const period of ["7d", "1m", "6m", "12m"] as const) {
    const { bars, incomeSatang, expenseSatang } = await analytics.period(period);
    expect(count[period] as readonly number[]).toContain(bars.length);
    expect(bars.reduce((total, bar) => total + bar.incomeSatang, 0)).toBe(incomeSatang);
    expect(bars.reduce((total, bar) => total + bar.expenseSatang, 0)).toBe(expenseSatang);
  }
  const [week, whole] = [await analytics.period("1m"), await analytics.month(month)];
  expect(week.expenseSatang).toBe(whole.expenseSatang);
});

test("a day's net covers the whole day, even when the page ends inside it", async () => {
  const filters = { month: shiftMonth(month, -1) };
  const all = await transactions.list(filters, null, 1000);
  for (let limit = 1; limit < 12; limit++) {
    const page = await transactions.list(filters, null, limit);
    for (const [day, net] of Object.entries(page.dayNets)) expect(net).toBe(all.dayNets[day]!);
  }
}, 10_000);

test("paging continues after the last row was deleted", async () => {
  const filters = { month: shiftMonth(month, -2) };
  const first = await transactions.list(filters, null, 5);
  const before = await transactions.list(filters, first.nextCursor, 5);
  await transactions.remove(first.items.at(-1)!.id);
  expect((await transactions.list(filters, first.nextCursor, 5)).items).toEqual(before.items);
});
