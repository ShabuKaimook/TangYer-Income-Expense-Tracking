import { beforeEach, expect, test } from "bun:test";
import { transactions } from "@/db/schema";
import { createTestApp, OTHER } from "../../../test/app";

const { db, call } = await createTestApp();
const categories = (await call("GET", "/categories")).body as { id: string; kind: string }[];
const food = categories[0]!.id;
const transport = categories[1]!.id;
const salary = categories.find(({ kind }) => kind === "income")!.id;
const account = (await call("POST", "/accounts", { bank: "KBANK", accountMasked: "x1234", accountName: "Main" })).body
  .id as string;

const coffee = {
  type: "expense",
  amountSatang: 7000,
  categoryId: food,
  accountId: account,
  name: "ร้านกาแฟ",
  note: "ลาเต้เย็น",
  slipDate: "2026-11-10T08:12:00+07:00",
};
const add = async (over = {}) => (await call("POST", "/transactions", { ...coffee, ...over })).body;
const list = async (query = "") => (await call("GET", `/transactions${query}`)).body;

beforeEach(async () => {
  await db.delete(transactions);
});

test("creates, reads, edits and deletes", async () => {
  const created = await add({ name: "  ร้านกาแฟ " });
  expect(created).toMatchObject({
    amountSatang: 7000,
    note: "ลาเต้เย็น",
    accountId: account,
    slipDate: "2026-11-10T01:12:00.000Z",
    bank: "KBANK",
    feeSatang: 0,
    category: { id: food, name: "อาหาร" },
  });
  const edited = await call("PATCH", `/transactions/${created.id}`, {
    ...coffee,
    amountSatang: 8000,
    note: " ",
    accountId: null,
  });
  expect(edited.body).toMatchObject({ amountSatang: 8000, note: null, bank: null });
  expect((await call("DELETE", `/transactions/${created.id}`)).status).toBe(204);
  expect((await call("GET", `/transactions/${created.id}`)).status).toBe(404);
});

test("refuses values that do not fit together", async () => {
  const bad = [
    { amountSatang: 0 },
    { amountSatang: 70.5 },
    { name: "  " },
    { categoryId: null },
    { categoryId: salary },
    { categoryId: "nope" },
    { accountId: "nope" },
    { type: "transfer" },
    { slipDate: "2026-11-10" },
    { slipDate: "2026-13-45T00:00:00Z" },
    { slipDate: "2999-01-01T00:00:00Z" },
  ];
  for (const over of bad)
    expect({ over, status: (await call("POST", "/transactions", { ...coffee, ...over })).status }).toEqual({
      over,
      status: 422,
    });
  expect((await add({ type: "transfer", categoryId: null })).category).toBeNull();
});

test("filters by Bangkok month, category and amount", async () => {
  // 00:30 on 1 November in Bangkok is still October in UTC.
  const first = await add({ slipDate: "2026-10-31T17:30:00Z", amountSatang: 100 });
  await add({ slipDate: "2026-10-31T16:59:59Z" });
  const bus = await add({ categoryId: transport, amountSatang: 3000 });
  await add({ type: "income", categoryId: salary, amountSatang: 3000 });
  const ids = (page: { items: { id: string }[] }) => page.items.map(({ id }) => id);
  expect((await list("?month=2026-11")).total).toBe(3);
  expect((await list("?month=2026-10")).total).toBe(1);
  expect(ids(await list(`?month=2026-11&categoryIds=${transport},${food}`))).toEqual([bus.id, first.id]);
  expect(ids(await list("?maxSatang=100"))).toEqual([first.id]);
  expect((await list("?minSatang=3000&maxSatang=3000")).total).toBe(2);
  expect((await call("GET", "/transactions?month=2026-13")).status).toBe(422);
});

test("pages without repeats or gaps, also when rows share a time or the last one is deleted", async () => {
  for (let index = 0; index < 7; index++) await add({ amountSatang: index + 1 });
  const all = (await list()).items.map(({ id }: { id: string }) => id);
  const first = await list("?limit=3");
  expect(first.total).toBe(7);
  await call("DELETE", `/transactions/${first.items[2].id}`);
  const second = await list(`?limit=3&cursor=${first.nextCursor}`);
  const third = await list(`?limit=3&cursor=${second.nextCursor}`);
  expect([...first.items, ...second.items, ...third.items].map(({ id }) => id)).toEqual(all);
  expect(third.nextCursor).toBeNull();
  expect((await call("GET", "/transactions?cursor=nope")).status).toBe(422);
});

test("a day's net covers the whole day, counts fees and ignores transfers", async () => {
  await add({ amountSatang: 1000, feeSatang: 10 });
  await add({ type: "income", categoryId: salary, amountSatang: 5000 });
  await add({ type: "transfer", categoryId: null, amountSatang: 99_999, feeSatang: 25 });
  await add({ slipDate: "2026-11-09T23:59:00+07:00", amountSatang: 300 });
  expect((await list("?limit=1")).dayNets).toEqual({ "2026-11-10": 5000 - 1000 - 10 - 25 });
  expect((await list()).dayNets).toEqual({ "2026-11-10": 3965, "2026-11-09": -300 });
  expect((await list(`?categoryIds=${food}`)).dayNets).toEqual({ "2026-11-10": -1010, "2026-11-09": -300 });
});

test("an edit keeps the fee and a deleted account, but nothing new can use that account", async () => {
  const old = (await call("POST", "/accounts", { bank: "SCB", accountMasked: "x9999", accountName: "Old" })).body.id;
  const { id } = await add({ accountId: old, feeSatang: 500 });
  await call("DELETE", `/accounts/${old}`);
  expect((await call("PATCH", `/transactions/${id}`, { ...coffee, accountId: old })).body).toMatchObject({
    bank: "SCB",
    feeSatang: 500,
  });
  expect((await call("POST", "/transactions", { ...coffee, accountId: old })).status).toBe(422);
});

test("another user cannot see, change or use anything", async () => {
  const { id } = await add();
  expect((await call("GET", "/transactions", undefined, OTHER)).body).toEqual({
    items: [],
    total: 0,
    nextCursor: null,
    dayNets: {},
  });
  expect((await call("GET", `/transactions/${id}`, undefined, OTHER)).status).toBe(404);
  expect((await call("PATCH", `/transactions/${id}`, coffee, OTHER)).status).toBe(404);
  expect((await call("DELETE", `/transactions/${id}`, undefined, OTHER)).status).toBe(404);
  // My category and account, named by someone else.
  expect((await call("POST", "/transactions", coffee, OTHER)).status).toBe(422);
  expect((await list()).total).toBe(1);
});
