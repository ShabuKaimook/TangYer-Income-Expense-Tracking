import { expect, test } from "bun:test";
import { connectionDetail, lastUseLabel } from "@/features/tokens/last-use";
import type { Token } from "@/features/tokens/types";

const now = new Date("2026-12-29T18:00:00+07:00");
const token = (id: string, scope: Token["scope"], lastUsedAt: string | null): Token => ({
  id,
  name: id,
  scope,
  createdAt: "2026-11-01T00:00:00Z",
  lastUsedAt,
});

test("shows the time for today and yesterday, by the day in Bangkok", () => {
  expect(lastUseLabel("2026-12-29T01:12:00Z", now)).toBe("ใช้ล่าสุดวันนี้ 08:12");
  // Still the 28th in UTC, already the 29th in Bangkok.
  expect(lastUseLabel("2026-12-28T17:30:00Z", now)).toBe("ใช้ล่าสุดวันนี้ 00:30");
  expect(lastUseLabel("2026-12-28T09:05:00+07:00", now)).toBe("ใช้ล่าสุดเมื่อวาน 09:05");
});

test("shows a Buddhist date for older use, and says when there was none", () => {
  expect(lastUseLabel("2026-12-20T09:05:00+07:00", now)).toBe("ใช้ล่าสุดเมื่อ 20 ธ.ค. 2569");
  expect(lastUseLabel(null, now)).toBe("ยังไม่เคยใช้");
});

test("a connection uses the most recent use of its own scope", () => {
  const tokens = [
    token("old", "upload", "2026-12-20T09:05:00+07:00"),
    token("new", "upload", "2026-12-29T08:12:00+07:00"),
    token("widget", "read", null),
  ];
  expect(connectionDetail(tokens, "upload", now)).toBe("ใช้ล่าสุดวันนี้ 08:12");
  expect(connectionDetail(tokens, "read", now)).toBe("ยังไม่ได้เชื่อมต่อ");
  expect(connectionDetail([], "upload", now)).toBe("ยังไม่ได้เชื่อมต่อ");
});
