import { type SQL, sql } from "drizzle-orm";
import type { SQLiteColumn } from "drizzle-orm/sqlite-core";

/** Thailand has no daylight saving time, so the offset never changes. */
const OFFSET = "+07:00";
const OFFSET_SECONDS = 7 * 60 * 60;

/** `2026-12-29`, for the day in Bangkok. */
export const dayKey = (date: Date) => new Date(date.getTime() + OFFSET_SECONDS * 1000).toISOString().slice(0, 10);
/** `2026-12` */
export const monthKey = (date: Date) => dayKey(date).slice(0, 7);

export const shiftDay = (day: string, by: number) =>
  new Date(Date.parse(`${day}T00:00:00Z`) + by * 86_400_000).toISOString().slice(0, 10);
export const shiftMonth = (month: string, by: number) => {
  const [year = 0, index = 1] = month.split("-").map(Number);
  return new Date(Date.UTC(year, index - 1 + by, 1)).toISOString().slice(0, 7);
};

export const startOfDay = (day: string) => new Date(`${day}T00:00:00${OFFSET}`);
export const startOfMonth = (month: string) => startOfDay(`${month}-01`);

/** The same keys inside a query. */
export const dayOf = (column: SQLiteColumn): SQL<string> =>
  sql<string>`date(${column} / 1000 + ${sql.raw(String(OFFSET_SECONDS))}, 'unixepoch')`;

/** First days of the weeks of a month: 1, 8, 15, 22, and 29 when the month is longer. */
export const weekStarts = (month: string) =>
  ["01", "08", "15", "22", "29"].map((day) => `${month}-${day}`).filter((day) => monthKey(startOfDay(day)) === month);
