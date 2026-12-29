import { createFileRoute } from "@tanstack/react-router";
import { EditTransactionPage } from "@/features/transaction-form/edit-page";

export const Route = createFileRoute("/_app/transactions/$id")({ component: EditRoute });

function EditRoute() {
  const { id } = Route.useParams();
  return <EditTransactionPage key={id} id={id} />;
}
