import { expect, test } from "bun:test";
import { createTestApp, OTHER } from "../../../test/app";

const { call } = await createTestApp();
const all = (await call("GET", "/categories")).body as { id: string; kind: string }[];
const [food, transport] = [all[0]!.id, all[1]!.id];
const salary = all.find(({ kind }) => kind === "income")!.id;
const makro = { name: "แมคโคร", accountMasked: "XXX-x-x4321-x", categoryId: food };

test("remembers that a shop is an expense for food", async () => {
  const { body } = await call("POST", "/payees", { ...makro, name: "  แมคโคร " });
  expect(body).toEqual({
    id: body.id,
    name: "แมคโคร",
    accountMasked: "xxx-x-x4321-x",
    category: { id: food, kind: "expense", name: "อาหาร", icon: "utensils", color: "orange" },
  });
  expect((await call("GET", "/payees")).body).toEqual([body]);
  const moved = await call("PATCH", `/payees/${body.id}`, { ...makro, accountMasked: " ", categoryId: transport });
  expect(moved.body).toMatchObject({ accountMasked: null, category: { id: transport } });
  expect((await call("DELETE", `/payees/${body.id}`)).status).toBe(204);
  expect((await call("DELETE", `/payees/${body.id}`)).status).toBe(404);
});

test("a name is used once per type, so a friend can be both", async () => {
  const friend = { name: "Somchai", accountMasked: null, categoryId: food };
  expect((await call("POST", "/payees", friend)).status).toBe(200);
  expect((await call("POST", "/payees", { ...friend, name: "somchai", categoryId: transport })).status).toBe(409);
  const income = (await call("POST", "/payees", { ...friend, categoryId: salary })).body;
  expect(income.category.kind).toBe("income");
  expect((await call("PATCH", `/payees/${income.id}`, friend)).status).toBe(409);
});

test("refuses an empty name, a full account number and an unknown category", async () => {
  for (const bad of [{ name: "  " }, { accountMasked: "123-4-56789-0" }, { categoryId: "nope" }])
    expect((await call("POST", "/payees", { ...makro, ...bad })).status).toBe(422);
});

test("another user cannot see, change or use anything", async () => {
  const { id } = (await call("POST", "/payees", makro)).body;
  expect((await call("GET", "/payees", undefined, OTHER)).body).toEqual([]);
  expect((await call("PATCH", `/payees/${id}`, makro, OTHER)).status).toBe(404);
  expect((await call("DELETE", `/payees/${id}`, undefined, OTHER)).status).toBe(404);
  expect((await call("POST", "/payees", makro, OTHER)).status).toBe(422);
});
