import { expect, test } from "bun:test";
import { seedDatabase } from "@/db/seed";
import { createTestApp, OTHER } from "../../../test/app";

const { database, call } = await createTestApp();
const pets = { kind: "expense", name: "สัตว์เลี้ยง", icon: "pet", color: "teal" };

test("a user starts with the default categories, once", async () => {
  await seedDatabase(database);
  const { body } = await call("GET", "/categories");
  expect(body).toHaveLength(8);
  expect(body[0]).toEqual({
    id: expect.any(String),
    kind: "expense",
    name: "อาหาร",
    icon: "utensils",
    color: "orange",
  });
});

test("adds and edits a category", async () => {
  const { body } = await call("POST", "/categories", { ...pets, name: "  สัตว์  เลี้ยง " });
  expect(body.name).toBe("สัตว์ เลี้ยง");
  expect((await call("PATCH", `/categories/${body.id}`, { ...pets, color: "pink" })).body).toEqual({
    ...pets,
    id: body.id,
    color: "pink",
  });
});

test("a name is used once per type, ignoring case", async () => {
  const gym = { ...pets, name: "Gym", icon: "gym" };
  expect((await call("POST", "/categories", gym)).status).toBe(200);
  expect(await call("POST", "/categories", { ...gym, name: "gym" })).toMatchObject({
    status: 409,
    body: { error: { code: "conflict" } },
  });
  expect((await call("POST", "/categories", { ...gym, kind: "income" })).status).toBe(200);
});

test("refuses bad values and a change of type", async () => {
  for (const bad of [
    { name: "   " },
    { name: "ก".repeat(31) },
    { color: "gray" },
    { icon: "transfer" },
    { kind: "transfer" },
  ])
    expect((await call("POST", "/categories", { ...pets, ...bad })).status).toBe(422);
  const { id, ...food } = (await call("GET", "/categories")).body[0];
  expect((await call("PATCH", `/categories/${id}`, { ...food, kind: "income" })).status).toBe(422);
});

test("another user cannot see or edit it", async () => {
  const { id, ...food } = (await call("GET", "/categories")).body[0];
  expect((await call("GET", "/categories", undefined, OTHER)).body).toEqual([]);
  expect((await call("PATCH", `/categories/${id}`, food, OTHER)).status).toBe(404);
});
