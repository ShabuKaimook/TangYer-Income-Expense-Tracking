import { expect, test } from "bun:test";
import { formatDate, formatDateTime, formatDayLabel } from "@/lib/date";
import { groupByDay, type Transaction } from "@/lib/transactions";

const make = (over: Partial<Transaction>): Transaction => ({
  id: "x",
  type: "expense",
  category: null,
  name: "",
  note: null,
  amountSatang: 100,
  accountId: null,
  bank: null,
  slipDate: "2026-12-29T01:00:00Z",
  createdAt: "2026-12-29T01:00:00Z",
  slipImageUrl: null,
  ...over,
});

test("shows Buddhist years in Bangkok time", () => {
  expect(formatDate("2026-12-27T01:15:00Z")).toBe("27 ธ.ค. 2569");
  expect(formatDateTime("2026-12-31T17:30:00Z")).toBe("1 ม.ค. 2570 00:30");
});

test("labels today, yesterday and older days", () => {
  const now = new Date("2026-12-29T18:00:00+07:00");
  expect(formatDayLabel("2026-12-29T00:05:00+07:00", now)).toBe("วันนี้ 29 ธ.ค.");
  expect(formatDayLabel("2026-12-28T23:59:00+07:00", now)).toBe("เมื่อวาน 28 ธ.ค.");
  expect(formatDayLabel("2026-12-27T10:00:00+07:00", now)).toBe("อา. 27 ธ.ค.");
});

test("groups by Bangkok day, not UTC day", () => {
  const days = groupByDay([make({ id: "a", slipDate: "2026-12-28T17:30:00Z" }), make({ id: "b", slipDate: "2026-12-28T16:30:00Z" })]);
  expect(days.map(({ key }) => key)).toEqual(["2026-12-29", "2026-12-28"]);
});

test("transfers do not change the day's net", () => {
  const [day] = groupByDay([
    make({ type: "income", amountSatang: 500 }),
    make({ type: "expense", amountSatang: 200 }),
    make({ type: "transfer", amountSatang: 9999 }),
  ]);
  expect(day?.netSatang).toBe(300);
});
