import { Elysia, t } from "elysia";
import type { Auth } from "@/lib/fake-auth";
import { imageBody } from "@/lib/schema";
import type { SlipsHandler } from "@/modules/slips/slips.handler";
import { transactionBody } from "@/modules/transactions/transactions.schema";

export const createSlipsRouter = (auth: Auth, handler: SlipsHandler) =>
  new Elysia({ prefix: "/slips" })
    .use(auth)
    .get("/", handler.list, { query: t.Object({ status: t.Literal("needs_review") }) })
    .post("/", handler.upload, { body: imageBody })
    .get("/:id/image", handler.image)
    .post("/:id/confirm", handler.confirm, { body: transactionBody });
