import { text } from "@/lib/text";

const TIME_ZONE = "Asia/Bangkok";

/** th-TH shows Buddhist years (2569). Stored dates stay Gregorian. */
const thai = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("th-TH", { timeZone: TIME_ZONE, ...options });

const dateFormat = thai({ day: "numeric", month: "short", year: "numeric" });
const dayFormat = thai({ day: "numeric", month: "short" });
const timeFormat = thai({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const keyFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export const DAY_MS = 24 * 60 * 60 * 1000;

/** `2026-12-29`, for the day in Bangkok. */
export const dayKey = (date: Date) => keyFormat.format(date);

export const formatDate = (iso: string) => dateFormat.format(new Date(iso));

export const formatDateTime = (iso: string) => `${formatDate(iso)} ${timeFormat.format(new Date(iso))}`;

/** `วันนี้ 29 ธ.ค.`, `เมื่อวาน 28 ธ.ค.` or `อา. 27 ธ.ค.` */
export const formatDayLabel = (iso: string, now: Date) => {
  const date = new Date(iso);
  const key = dayKey(date);
  const day = dayFormat.format(date);
  if (key === dayKey(now)) return `${text.today} ${day}`;
  if (key === dayKey(new Date(now.getTime() - DAY_MS))) return `${text.yesterday} ${day}`;
  // Browsers disagree on Thai short weekdays, so the names are ours.
  return `${formatWeekday(key)} ${day}`;
};

/** `2026-12`, for the month in Bangkok. */
export const monthKey = (date: Date) => dayKey(date).slice(0, 7);

export const shiftMonth = (month: string, by: number) => {
  const [year = 0, index = 1] = month.split("-").map(Number);
  return new Date(Date.UTC(year, index - 1 + by, 1)).toISOString().slice(0, 7);
};

/** Newest first, starting with the current month. */
export const recentMonths = (now: Date, count: number) =>
  Array.from({ length: count }, (_, index) => shiftMonth(monthKey(now), -index));

const noon = (month: string) => new Date(`${month}-15T12:00:00+07:00`);
const monthFormat = thai({ month: "short", year: "numeric" });
const monthNameFormat = thai({ month: "short" });

/** `ธ.ค. 2569` */
export const formatMonth = (month: string) => monthFormat.format(noon(month));
/** `ธ.ค.` */
export const formatMonthName = (month: string) => monthNameFormat.format(noon(month));

/** Values for date and time inputs, in Bangkok time. */
export const toDateInput = (iso: string) => dayKey(new Date(iso));
export const toTimeInput = (iso: string) => timeFormat.format(new Date(iso));
export const fromDateInputs = (date: string, time: string) => `${date}T${time}:00+07:00`;

/** Days 1-7, 8-14, 15-21, 22-28, and 29 to the end when the month is longer. */
export const weeksOfMonth = (month: string) => {
  const last = new Date(noon(shiftMonth(month, 1)).getTime() - 15 * DAY_MS).getUTCDate();
  return [1, 8, 15, 22, 29]
    .filter((from) => from <= last)
    .map((from) => ({ from, to: Math.min(from + 6, last), key: `${month}-${String(from).padStart(2, "0")}` }));
};

/** `อ.` */
export const formatWeekday = (day: string) => text.weekdays[new Date(day).getUTCDay()] ?? "";

/** `2569` for 2026. */
export const toBuddhistYear = (year: number) => year + 543;
