import type { WithUser } from "@/lib/http";
import type { AnalyticsService, Period } from "@/modules/analytics/analytics.service";

export const createAnalyticsHandler = (analytics: AnalyticsService) => {
  const period = ({ userId, query }: WithUser & { query: { period: Period } }) =>
    analytics.period(userId, query.period);

  const month = ({ userId, params }: WithUser & { params: { month: string } }) => analytics.month(userId, params.month);

  return { period, month };
};

export type AnalyticsHandler = ReturnType<typeof createAnalyticsHandler>;
