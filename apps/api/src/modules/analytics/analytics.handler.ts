import type { WithUser } from "@/lib/http";
import type { AnalyticsService, Period } from "@/modules/analytics/analytics.service";

export const createAnalyticsHandler = (analytics: AnalyticsService) => ({
  period: ({ userId, query }: WithUser & { query: { period: Period } }) => analytics.period(userId, query.period),
  month: ({ userId, params }: WithUser & { params: { month: string } }) => analytics.month(userId, params.month),
});

export type AnalyticsHandler = ReturnType<typeof createAnalyticsHandler>;
