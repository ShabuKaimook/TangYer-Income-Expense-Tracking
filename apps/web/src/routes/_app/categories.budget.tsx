import { createFileRoute } from "@tanstack/react-router";
import { BudgetPage } from "@/features/budgets/budget-page";

export const Route = createFileRoute("/_app/categories/budget")({ component: BudgetPage });
