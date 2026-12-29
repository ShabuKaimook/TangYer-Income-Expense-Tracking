import { Elysia } from "elysia";
import type { Auth } from "@/lib/fake-auth";
import type { TransactionsHandler } from "@/modules/transactions/transactions.handler";
import { listQuery, transactionBody } from "@/modules/transactions/transactions.schema";

export const createTransactionsRouter = (auth: Auth, handler: TransactionsHandler) =>
  new Elysia({ prefix: "/transactions" })
    .use(auth)
    .get("/", handler.list, { query: listQuery })
    .post("/", handler.create, { body: transactionBody })
    .get("/:id", handler.get)
    .patch("/:id", handler.update, { body: transactionBody })
    .delete("/:id", handler.remove);
