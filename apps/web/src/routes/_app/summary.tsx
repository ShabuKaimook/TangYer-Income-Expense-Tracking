import { createFileRoute } from "@tanstack/react-router";
import { parseSummarySearch } from "@/features/analytics/period";
import { SummaryPage } from "@/features/analytics/summary-page";

const SummaryRoute = () => {
  // The router adds back the raw values that validateSearch left out, so an invalid one has to be dropped here.
  const search = parseSummarySearch(Route.useSearch());
  const navigate = Route.useNavigate();
  return (
    <SummaryPage
      search={search}
      // Replaced, so Back leaves the page instead of undoing each choice.
      onSearchChange={(next) => navigate({ search: next, replace: true, resetScroll: false })}
    />
  );
};

export const Route = createFileRoute("/_app/summary")({
  validateSearch: parseSummarySearch,
  component: SummaryRoute,
});
