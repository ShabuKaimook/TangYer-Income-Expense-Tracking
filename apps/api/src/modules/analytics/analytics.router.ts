import { Elysia, t } from "elysia";
import type { Auth } from "@/lib/fake-auth";
import { month } from "@/lib/schema";
import type { AnalyticsHandler } from "@/modules/analytics/analytics.handler";

export const createAnalyticsRouter = (auth: Auth, handler: AnalyticsHandler) =>
  new Elysia({ prefix: "/analytics" })
    .use(auth)
    .get("/", handler.period, { query: t.Object({ period: t.UnionEnum(["7d", "1m", "6m", "12m"]) }) })
    .get("/months/:month", handler.month, { params: t.Object({ month }) });
