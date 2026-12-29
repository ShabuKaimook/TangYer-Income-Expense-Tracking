import { beforeEach, expect, test } from "bun:test";
import { budgets } from "@/db/schema";
import { createTestApp, OTHER } from "../../../test/app";

const { db, call } = await createTestApp();
const all = (await call("GET", "/categories")).body as { id: string; kind: string }[];
const food = all[0]!.id;
const transport = all[1]!.id;
const salary = all.find(({ kind }) => kind === "income")!.id;
const save = (month: string, amountSatang: number, categories: [string, number][] = [], userId?: string) =>
  call(
    "PUT",
    `/budgets/${month}`,
    { amountSatang, categories: categories.map(([categoryId, amount]) => ({ categoryId, amountSatang: amount })) },
    userId,
  );
const get = async (month: string, userId?: string) =>
  (await call("GET", `/budgets/${month}`, undefined, userId)).body.budget;

beforeEach(async () => {
  await db.delete(budgets);
});

test("a budget stays in use until a later month has its own", async () => {
  await save("2026-10", 1000, [[food, 600]]);
  await save("2026-12", 2000);
  expect(await get("2026-09")).toBeNull();
  expect(await get("2026-11")).toEqual({
    month: "2026-10",
    amountSatang: 1000,
    categories: [{ categoryId: food, amountSatang: 600 }],
  });
  expect(await get("2027-03")).toEqual({ month: "2026-12", amountSatang: 2000, categories: [] });
});

test("saving again replaces the whole month, and 0 means no budget", async () => {
  await save("2026-12", 1000, [
    [food, 600],
    [transport, 400],
  ]);
  expect(
    (
      await save("2026-12", 900, [
        [food, 900],
        [transport, 0],
      ])
    ).body.budget.categories,
  ).toHaveLength(1);
  expect(await get("2026-12")).toEqual({
    month: "2026-12",
    amountSatang: 900,
    categories: [{ categoryId: food, amountSatang: 900 }],
  });
});

test("refuses categories over the month, twice, unknown or for income, and keeps the old budget", async () => {
  await save("2026-12", 1000, [[food, 1000]]);
  const bad: [string, number][][] = [
    [
      [food, 600],
      [transport, 401],
    ],
    [
      [food, 1],
      [food, 1],
    ],
    [["nope", 1]],
    [[salary, 1]],
  ];
  for (const categories of bad) expect((await save("2026-12", 1000, categories)).status).toBe(422);
  expect((await save("2026-12", 0)).status).toBe(422);
  expect((await save("2026-13", 1000)).status).toBe(422);
  expect((await get("2026-12")).categories).toEqual([{ categoryId: food, amountSatang: 1000 }]);
});

test("another user has their own budget and cannot use my categories", async () => {
  await save("2026-12", 1000);
  expect(await get("2026-12", OTHER)).toBeNull();
  expect((await save("2026-12", 5, [[food, 1]], OTHER)).status).toBe(422);
  await save("2026-12", 5, [], OTHER);
  expect((await get("2026-12")).amountSatang).toBe(1000);
});
