import { t } from "elysia";

const satang = { maximum: 1_000_000_000_000 };

export const transactionBody = t.Object({
  type: t.UnionEnum(["expense", "income", "transfer"]),
  amountSatang: t.Integer({ minimum: 1, ...satang }),
  /** Left out on an edit: the fee stays as it was. */
  feeSatang: t.Optional(t.Integer({ minimum: 0, ...satang })),
  categoryId: t.Nullable(t.String()),
  accountId: t.Nullable(t.String()),
  name: t.String({ minLength: 1, maxLength: 200 }),
  note: t.Nullable(t.String({ maxLength: 1000 })),
  /** With its time zone, such as `2026-12-29T08:12:00+07:00`. */
  slipDate: t.String({ pattern: "^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}(:\\d{2}(\\.\\d+)?)?(Z|[+-]\\d{2}:\\d{2})$" }),
});

export const month = t.String({ pattern: "^\\d{4}-(0[1-9]|1[0-2])$" });

export const listQuery = t.Object({
  month: t.Optional(month),
  /** Separated by commas. */
  categoryIds: t.Optional(t.String()),
  minSatang: t.Optional(t.Integer({ minimum: 0 })),
  maxSatang: t.Optional(t.Integer({ minimum: 0 })),
  limit: t.Optional(t.Integer({ minimum: 1, maximum: 100 })),
  cursor: t.Optional(t.String({ maxLength: 200 })),
});
