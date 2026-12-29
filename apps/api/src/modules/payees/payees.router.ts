import { Elysia, t } from "elysia";
import type { Auth } from "@/lib/fake-auth";
import type { PayeesHandler } from "@/modules/payees/payees.handler";

const body = t.Object({
  name: t.String({ minLength: 1, maxLength: 100 }),
  accountMasked: t.Nullable(t.String({ maxLength: 30 })),
  categoryId: t.String(),
});

export const createPayeesRouter = (auth: Auth, handler: PayeesHandler) =>
  new Elysia({ prefix: "/payees" })
    .use(auth)
    .get("/", handler.list)
    .post("/", handler.create, { body })
    .patch("/:id", handler.update, { body })
    .delete("/:id", handler.remove);
