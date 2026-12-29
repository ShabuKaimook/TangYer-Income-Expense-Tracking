import { createFileRoute } from "@tanstack/react-router";
import { NewTransactionPage } from "@/features/transaction-form/new-page";

export const Route = createFileRoute("/_app/transactions/new")({ component: NewTransactionPage });
