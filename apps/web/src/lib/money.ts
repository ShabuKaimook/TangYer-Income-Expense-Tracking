/** Money is always integer satang. 1 baht = 100 satang. */

type SignMode = "auto" | "always";

const groupThousands = (digits: string) => digits.replace(/\B(?=(\d{3})+$)/g, ",");

const plain = (satang: number) => {
  const abs = Math.abs(satang);
  const rest = abs % 100;
  const baht = groupThousands(String((abs - rest) / 100));
  return rest ? `${baht}.${String(rest).padStart(2, "0")}` : baht;
};

/** `฿19,403`, `-฿70.50`, or `+฿6,612` with sign "always". */
export const formatBaht = (satang: number, sign: SignMode = "auto") => {
  const prefix = satang < 0 ? "-" : satang > 0 && sign === "always" ? "+" : "";
  return `${prefix}฿${plain(satang)}`;
};

/** Same as formatBaht without the currency, for inputs. */
export const formatBahtInput = (satang: number | null) => (satang === null ? "" : plain(satang));

/** Reads what a person typed. Works on the digits, so there is no float rounding. */
export const parseBahtInput = (text: string): number | null => {
  const [baht = "", rest = ""] = text.replace(/[^\d.]/g, "").split(".");
  if (!baht && !rest) return null;
  return Number(baht || "0") * 100 + Number(rest.slice(0, 2).padEnd(2, "0"));
};

/** Share of a total as a whole percent. 0 when there is no total. */
export const percentOf = (part: number, total: number) => (total > 0 ? Math.round((part / total) * 100) : 0);
