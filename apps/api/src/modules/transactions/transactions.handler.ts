import { AppError } from "@/lib/errors";
import type { WithId, WithImage, WithUser } from "@/lib/http";
import type { listQuery, transactionBody } from "@/modules/transactions/transactions.schema";
import type { TransactionValues } from "@/modules/transactions/transactions.repository";
import type { TransactionsService } from "@/modules/transactions/transactions.service";

type WithBody = { body: typeof transactionBody.static };

export const toValues = ({ slipDate, ...rest }: WithBody["body"]): TransactionValues => {
  const date = new Date(slipDate);
  if (Number.isNaN(date.getTime())) throw new AppError("invalid", "The date does not exist");
  return { ...rest, slipDate: date };
};

/** The image is private, so the client gets a link to the API and never to the storage. */
export const toResponse = <Row extends { slipId: string | null }>({ slipId, ...row }: Row) => ({
  ...row,
  slipImageUrl: slipId === null ? null : `/api/slips/${slipId}/image`,
});

export const createTransactionsHandler = (transactions: TransactionsService) => ({
  list: async ({ userId, query }: WithUser & { query: typeof listQuery.static }) => {
    const { cursor, limit = 30, categoryIds, ...filters } = query;
    const ids = categoryIds?.split(",").filter(Boolean);
    const page = await transactions.list(userId, { ...filters, categoryIds: ids }, cursor, limit);
    return { ...page, items: page.items.map(toResponse) };
  },
  get: async ({ userId, params }: WithId) => toResponse(await transactions.get(userId, params.id)),
  create: async ({ userId, body }: WithUser & WithBody) => toResponse(await transactions.create(userId, toValues(body))),
  update: async ({ userId, params, body }: WithId & WithBody) =>
    toResponse(await transactions.update(userId, params.id, toValues(body))),
  setImage: async ({ userId, params, body }: WithId & WithImage) =>
    toResponse(await transactions.setImage(userId, params.id, body.image)),
  remove: async ({ userId, params }: WithId) => {
    await transactions.remove(userId, params.id);
    return new Response(null, { status: 204 });
  },
});

export type TransactionsHandler = ReturnType<typeof createTransactionsHandler>;
