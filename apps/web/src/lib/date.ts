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

const DAY_MS = 24 * 60 * 60 * 1000;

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
  return `${text.weekdays[new Date(key).getUTCDay()]} ${day}`;
};
