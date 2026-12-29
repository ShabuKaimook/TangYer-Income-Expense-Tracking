import { Elysia, t } from "elysia";
import type { Auth } from "@/lib/fake-auth";
import type { AccountsHandler } from "@/modules/accounts/accounts.handler";

const body = t.Object({
  bank: t.String({ minLength: 1, maxLength: 20 }),
  accountMasked: t.String({ minLength: 1, maxLength: 30 }),
  accountName: t.String({ minLength: 1, maxLength: 60 }),
});

export const createAccountsRouter = (auth: Auth, handler: AccountsHandler) =>
  new Elysia({ prefix: "/accounts" })
    .use(auth)
    .get("/", handler.list)
    .post("/", handler.create, { body })
    .patch("/:id", handler.update, { body })
    .delete("/:id", handler.remove);
