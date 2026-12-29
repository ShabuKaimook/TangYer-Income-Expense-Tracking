import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll } from "bun:test";
import { createApp } from "@/app";
import { seedDatabase } from "@/db/seed";
import { createDiskStorage } from "@/lib/image-storage";
import { FAKE_USER_ID } from "@/lib/fake-auth";
import { openTestDatabase } from "./database";

export const ME = FAKE_USER_ID;
/** A second user, to test that nobody reads or changes the data of others. */
export const OTHER = "00000000-0000-4000-8000-000000000002";

/** A real database in a temporary folder, with two users. */
export const createTestApp = async () => {
  const folder = mkdtempSync(join(tmpdir(), "slip-tracker-"));
  const database = openTestDatabase(folder);
  afterAll(async () => {
    await database.close();
    rmSync(folder, { recursive: true, force: true });
  });
  await database.migrate();
  await seedDatabase(database);
  await database.db.insert(database.tables.users).values({ id: OTHER, name: "Other", email: "other@example.com" });
  const app = createApp(database, createDiskStorage(join(folder, "images")));

  const call = async (method: string, path: string, body?: unknown, userId = ME) => {
    const response = await app.handle(
      new Request(`http://test/api${path}`, {
        method,
        headers: { "x-user-id": userId, ...(body !== undefined && { "content-type": "application/json" }) },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
    );
    const text = await response.text();
    return { status: response.status, body: (text ? JSON.parse(text) : null) as any };
  };
  const upload = async (method: string, path: string, image: Blob, userId = ME) => {
    const body = new FormData();
    body.set("image", image, "slip");
    const response = await app.handle(
      new Request(`http://test/api${path}`, { method, headers: { "x-user-id": userId }, body }),
    );
    return { status: response.status, body: (await response.json()) as any };
  };
  const readImage = (path: string, userId = ME) =>
    app.handle(new Request(`http://test${path}`, { headers: { "x-user-id": userId } }));
  return { database, app, call, upload, readImage, imageFolder: join(folder, "images") };
};
