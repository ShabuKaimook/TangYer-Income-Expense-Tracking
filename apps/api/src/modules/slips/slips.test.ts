import { readdirSync } from "node:fs";
import { expect, test } from "bun:test";
import { createTestApp, ME, OTHER } from "../../../test/app";

const { call, upload, readImage, imageFolder } = await createTestApp();
const food = (await call("GET", "/categories")).body[0].id as string;
const HEADER = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const png = (content: string) => new Blob([new Uint8Array(HEADER), content], { type: "image/png" });
const values = {
  type: "expense",
  amountSatang: 5500,
  categoryId: food,
  accountId: null,
  name: "ร้านอาหาร",
  note: null,
  slipDate: "2026-11-10T12:00:00+07:00",
};
const toReview = async (userId?: string) => (await call("GET", "/slips?status=needs_review", undefined, userId)).body;
const files = () => readdirSync(`${imageFolder}/${ME}`);

test("an uploaded slip waits for review and counts only after it is confirmed", async () => {
  const { slipId } = (await upload("POST", "/slips", png("one"))).body;
  const [slip] = await toReview();
  expect(slip).toMatchObject({ id: slipId, missing: ["amount", "date", "type"], draft: { amountSatang: null } });
  expect((await call("GET", "/transactions")).body.total).toBe(0);

  const image = await readImage(slip.imageUrl);
  expect(image.headers.get("content-type")).toBe("image/png");
  expect(await image.bytes()).toEqual(await png("one").bytes());

  expect((await call("POST", `/slips/${slipId}/confirm`, { ...values, amountSatang: 0 })).status).toBe(422);
  expect(await toReview()).toHaveLength(1);
  const confirmed = await call("POST", `/slips/${slipId}/confirm`, values);
  expect(confirmed.body).toMatchObject({ amountSatang: 5500, slipImageUrl: slip.imageUrl });
  expect(await toReview()).toEqual([]);
  expect((await call("POST", `/slips/${slipId}/confirm`, values)).status).toBe(409);
});

test("confirming twice at once makes one transaction", async () => {
  const { slipId } = (await upload("POST", "/slips", png("twice"))).body;
  const before = (await call("GET", "/transactions")).body.total;
  const statuses = await Promise.all(
    [1, 2].map(async () => (await call("POST", `/slips/${slipId}/confirm`, values)).status),
  );
  expect(statuses.sort()).toEqual([200, 409]);
  expect((await call("GET", "/transactions")).body.total).toBe(before + 1);
});

test("blocks the same image for one user, but not for another", async () => {
  expect((await upload("POST", "/slips", png("same"))).status).toBe(200);
  const count = files().length;
  expect(await upload("POST", "/slips", png("same"))).toMatchObject({
    status: 409,
    body: { error: { code: "conflict" } },
  });
  expect(files()).toHaveLength(count);
  expect((await upload("POST", "/slips", png("same"), OTHER)).status).toBe(200);
});

test("looks inside the file instead of trusting its type", async () => {
  expect((await upload("POST", "/slips", new Blob(["<svg onload=alert(1)>"], { type: "image/png" }))).status).toBe(422);
  expect((await upload("POST", "/slips", png("big".repeat(4_000_000)))).status).toBe(422);
  expect((await call("POST", "/slips", {})).status).toBe(422);
});

test("a manual entry can get an image, change it, and deleting removes the file", async () => {
  const { id, slipImageUrl } = (await call("POST", "/transactions", values)).body;
  expect(slipImageUrl).toBeNull();
  const count = files().length;
  const first = (await upload("PUT", `/transactions/${id}/image`, png("receipt"))).body.slipImageUrl;
  const second = (await upload("PUT", `/transactions/${id}/image`, png("better"))).body.slipImageUrl;
  expect((await readImage(first)).status).toBe(404);
  expect((await readImage(second)).status).toBe(200);
  expect(files()).toHaveLength(count + 1);
  expect((await toReview()).some((slip: { imageUrl: string }) => slip.imageUrl === second)).toBe(false);
  await call("DELETE", `/transactions/${id}`);
  expect(files()).toHaveLength(count);
  expect((await upload("POST", "/slips", png("better"))).status).toBe(200);
});

test("another user cannot see, open, confirm or attach", async () => {
  const { slipId } = (await upload("POST", "/slips", png("private"))).body;
  const { id } = (await call("POST", "/transactions", values)).body;
  expect((await toReview(OTHER)).some((slip: { id: string }) => slip.id === slipId)).toBe(false);
  expect((await readImage(`/api/slips/${slipId}/image`, OTHER)).status).toBe(404);
  expect((await call("POST", `/slips/${slipId}/confirm`, values, OTHER)).status).toBe(404);
  expect((await upload("PUT", `/transactions/${id}/image`, png("theirs"), OTHER)).status).toBe(404);
});

test("slips wait in the order they arrived, also within one second", async () => {
  const sent: string[] = [];
  for (let index = 0; index < 6; index++) {
    sent.push((await upload("POST", "/slips", png(`order ${index}`), OTHER)).body.slipId);
    await Bun.sleep(2);
  }
  expect((await toReview(OTHER)).slice(-6).map(({ id }: { id: string }) => id)).toEqual(sent);
});
