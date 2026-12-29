import { AppError } from "@/lib/errors";
import type { Position } from "@/modules/transactions/transactions.repository";

export const encodeCursor = ({ slipDate, id }: Position) =>
  Buffer.from(`${slipDate.getTime()}.${id}`).toString("base64url");

export const decodeCursor = (cursor: string): Position => {
  const [, time, id] = /^(\d{1,15})\.(.+)$/.exec(Buffer.from(cursor, "base64url").toString()) ?? [];
  if (!time || !id) throw new AppError("invalid", "The cursor is not valid");
  return { slipDate: new Date(Number(time)), id };
};
