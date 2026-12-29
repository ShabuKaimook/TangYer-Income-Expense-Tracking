import { useState } from "react";
import { usePeriodTotals } from "@/features/analytics/queries";
import type { Period } from "@/features/analytics/types";

/** Keeps the last loaded period on screen while the next one loads, so the page does not flash. */
export const useLatestTotals = (period: Period) => {
  const query = usePeriodTotals(period);
  const [latest, setLatest] = useState(query.data);
  if (query.data && query.data !== latest) setLatest(query.data);
  return {
    totals: query.data ?? latest,
    stale: !query.data,
    // The count stays above 0 during a retry, so the message and its button do not disappear.
    failed: !query.data && query.errorUpdateCount > 0,
    retrying: query.isFetching,
    retry: () => query.refetch(),
  };
};
