import { AppError } from "@/lib/errors";
import type { WithId, WithUser } from "@/lib/http";
import type { listQuery, transactionBody } from "@/modules/transactions/transactions.schema";
import type { TransactionValues } from "@/modules/transactions/transactions.repository";
import type { TransactionsService } from "@/modules/transactions/transactions.service";

type WithBody = { body: typeof transactionBody.static };

export const toValues = ({ slipDate, ...rest }: WithBody["body"]): TransactionValues => {
  const date = new Date(slipDate);
  if (Number.isNaN(date.getTime())) throw new AppError("invalid", "The date does not exist");
  return { ...rest, slipDate: date };
};

export const createTransactionsHandler = (transactions: TransactionsService) => {
  const list = ({ userId, query }: WithUser & { query: typeof listQuery.static }) => {
    const { cursor, limit = 30, categoryIds, ...filters } = query;
    return transactions.list(
      userId,
      { ...filters, categoryIds: categoryIds?.split(",").filter(Boolean) },
      cursor,
      limit,
    );
  };

  const get = ({ userId, params }: WithId) => transactions.get(userId, params.id);

  const create = ({ userId, body }: WithUser & WithBody) => transactions.create(userId, toValues(body));

  const update = ({ userId, params, body }: WithId & WithBody) =>
    transactions.update(userId, params.id, toValues(body));

  const remove = async ({ userId, params }: WithId) => {
    await transactions.remove(userId, params.id);
    return new Response(null, { status: 204 });
  };

  return { list, get, create, update, remove };
};

export type TransactionsHandler = ReturnType<typeof createTransactionsHandler>;
