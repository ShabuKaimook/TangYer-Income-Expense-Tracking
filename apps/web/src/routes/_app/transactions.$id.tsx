import { createFileRoute } from "@tanstack/react-router";
import { EditTransactionPage } from "@/features/transaction-form/edit-page";

const EditRoute = () => {
  const { id } = Route.useParams();
  return <EditTransactionPage key={id} id={id} />;
};

export const Route = createFileRoute("/_app/transactions/$id")({ component: EditRoute });
