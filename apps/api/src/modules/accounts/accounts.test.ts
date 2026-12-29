import { expect, test } from "bun:test";
import { createTestApp, OTHER } from "../../../test/app";

const { call } = await createTestApp();
const kbank = { bank: "KBANK", accountMasked: "XXX-x-x1234-x", accountName: " บัญชีหลัก " };

test("adds, edits and deletes an account", async () => {
  const { status, body } = await call("POST", "/accounts", kbank);
  expect(status).toBe(200);
  expect(body).toEqual({
    id: expect.any(String),
    bank: "KBANK",
    accountMasked: "xxx-x-x1234-x",
    accountName: "บัญชีหลัก",
  });
  expect((await call("PATCH", `/accounts/${body.id}`, { ...kbank, bank: "SCB" })).body.bank).toBe("SCB");
  expect((await call("GET", "/accounts")).body).toHaveLength(1);
  expect((await call("DELETE", `/accounts/${body.id}`)).status).toBe(204);
  expect((await call("GET", "/accounts")).body).toEqual([]);
  expect((await call("DELETE", `/accounts/${body.id}`)).status).toBe(404);
});

test("refuses a full account number", async () => {
  for (const accountMasked of ["123-4-56789-0", "12", "abc123"])
    expect((await call("POST", "/accounts", { ...kbank, accountMasked })).status).toBe(422);
  expect((await call("POST", "/accounts", { bank: "KBANK" })).body.error.code).toBe("invalid");
});

test("another user cannot see, edit or delete it", async () => {
  const { id } = (await call("POST", "/accounts", kbank)).body;
  expect((await call("GET", "/accounts", undefined, OTHER)).body).toEqual([]);
  expect((await call("PATCH", `/accounts/${id}`, kbank, OTHER)).status).toBe(404);
  expect((await call("DELETE", `/accounts/${id}`, undefined, OTHER)).status).toBe(404);
  expect((await call("GET", "/accounts")).body).toHaveLength(1);
});
