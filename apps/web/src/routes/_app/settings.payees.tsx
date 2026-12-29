import { createFileRoute } from "@tanstack/react-router";
import { PayeesPage } from "@/features/payees/payees-page";

export const Route = createFileRoute("/_app/settings/payees")({ component: PayeesPage });
