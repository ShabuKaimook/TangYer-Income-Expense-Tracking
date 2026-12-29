import { Elysia, t } from "elysia";
import type { Auth } from "@/lib/fake-auth";
import { month, satang } from "@/lib/schema";
import type { BudgetsHandler } from "@/modules/budgets/budgets.handler";

const params = t.Object({ month });
const body = t.Object({
  amountSatang: satang({ minimum: 1 }),
  categories: t.Array(t.Object({ categoryId: t.String(), amountSatang: satang({ minimum: 0 }) }), { maxItems: 200 }),
});

export const createBudgetsRouter = (auth: Auth, handler: BudgetsHandler) =>
  new Elysia({ prefix: "/budgets" })
    .use(auth)
    .get("/:month", handler.get, { params })
    .put("/:month", handler.save, { params, body });
