import { createFileRoute } from "@tanstack/react-router";
import { parseTransactionSearch } from "@/features/transactions/filters";
import { TransactionsPage } from "@/features/transactions/transactions-page";

const Transactions = () => {
  // The router adds back URL values that validateSearch dropped, such as `min=abc`, so they are dropped again here.
  return <TransactionsPage search={parseTransactionSearch(Route.useSearch())} />;
};

export const Route = createFileRoute("/_app/")({ validateSearch: parseTransactionSearch, component: Transactions });
