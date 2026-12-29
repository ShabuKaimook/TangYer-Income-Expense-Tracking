import { createFileRoute } from "@tanstack/react-router";
import { ComingSoon } from "@/components/shared/coming-soon";
import { parseTransactionSearch } from "@/features/transactions/filters";
import { text } from "@/lib/text";

export const Route = createFileRoute("/_app/")({
  validateSearch: parseTransactionSearch,
  component: () => <ComingSoon title={text.nav.transactions} />,
});
