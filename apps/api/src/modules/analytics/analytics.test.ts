import { expect, test } from "bun:test";
import { ME, OTHER, createTestApp } from "../../../test/app";
import { createAnalyticsRepository } from "@/modules/analytics/analytics.repository";
import { createAnalyticsService } from "@/modules/analytics/analytics.service";

const { database, call } = await createTestApp();
const all = (await call("GET", "/categories")).body as { id: string; kind: string }[];
const [food, transport] = [all[0]!.id, all[1]!.id];
const salary = all.find(({ kind }) => kind === "income")!.id;
const add = async (slipDate: string, amountSatang: number, over = {}) => {
  const body = {
    type: "expense",
    amountSatang,
    categoryId: food,
    accountId: null,
    name: "x",
    note: null,
    slipDate,
    ...over,
  };
  expect((await call("POST", "/transactions", body)).status).toBe(200);
};

await add("2026-11-01T00:30:00+07:00", 100);
await add("2026-11-08T12:00:00+07:00", 1000, { feeSatang: 10 });
await add("2026-11-10T12:00:00+07:00", 2000, { categoryId: transport });
await add("2026-11-10T12:00:00+07:00", 9000, { type: "income", categoryId: salary, feeSatang: 5 });
await add("2026-11-10T12:00:00+07:00", 50_000, { type: "transfer", categoryId: null, feeSatang: 25 });
await add("2026-10-31T23:59:00+07:00", 7);
await add("2025-12-01T00:00:00+07:00", 3);
await add("2025-11-30T23:59:00+07:00", 1);

const analytics = createAnalyticsService(
  createAnalyticsRepository(database),
  () => new Date("2026-11-10T13:00:00+07:00"),
);

test("a month's totals: transfers do not count, fees always do", async () => {
  const { body } = await call("GET", "/analytics/months/2026-11");
  expect(body).toMatchObject({
    month: "2026-11",
    incomeSatang: 9000,
    expenseSatang: 3140,
    netSatang: 5860,
    otherFeesSatang: 30,
  });
  const amounts = (body.categories as { category: { id: string }; amountSatang: number }[]).map((row) => [
    row.category.id,
    row.amountSatang,
  ]);
  expect(amounts).toEqual([
    [salary, 9000],
    [transport, 2000],
    [food, 1110],
  ]);
});

test("7 days: one bar per day, ending today", async () => {
  const { bars, expenseSatang } = await analytics.period(ME, "7d");
  expect(bars.map(({ key }) => key)).toEqual(["04", "05", "06", "07", "08", "09", "10"].map((day) => `2026-11-${day}`));
  expect(bars.at(-1)).toEqual({ key: "2026-11-10", incomeSatang: 9000, expenseSatang: 2030 });
  expect(expenseSatang).toBe(3040);
});

test("1 month: one bar per week", async () => {
  const { bars } = await analytics.period(ME, "1m");
  expect(bars.map(({ key, expenseSatang }) => [key.slice(-2), expenseSatang])).toEqual([
    ["01", 100],
    ["08", 3040],
    ["15", 0],
    ["22", 0],
    ["29", 0],
  ]);
});

test("6 and 12 months: one bar per Bangkok month, and the bars add up to the totals", async () => {
  const half = await analytics.period(ME, "6m");
  expect(half.bars.map(({ key }) => key)).toEqual(["2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11"]);
  expect(half.bars.at(-2)!.expenseSatang).toBe(7);
  const year = await analytics.period(ME, "12m");
  expect(year.bars[0]).toEqual({ key: "2025-12", incomeSatang: 0, expenseSatang: 3 });
  expect(year.bars.reduce((total, bar) => total + bar.expenseSatang, 0)).toBe(year.expenseSatang);
});

test("a shorter February has 4 weeks", async () => {
  const february = createAnalyticsService(createAnalyticsRepository(database), () => new Date("2027-02-10T00:00:00Z"));
  expect((await february.period(ME, "1m")).bars).toHaveLength(4);
});

test("another user sees nothing, and bad periods are refused", async () => {
  expect((await call("GET", "/analytics/months/2026-11", undefined, OTHER)).body).toMatchObject({
    incomeSatang: 0,
    expenseSatang: 0,
    categories: [],
  });
  expect((await call("GET", "/analytics?period=12m", undefined, OTHER)).body.expenseSatang).toBe(0);
  expect((await call("GET", "/analytics?period=2y")).status).toBe(422);
  expect((await call("GET", "/analytics/months/2026-00")).status).toBe(422);
});
