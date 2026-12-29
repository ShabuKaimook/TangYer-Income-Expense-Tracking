import { createFileRoute } from "@tanstack/react-router";
import { ManageCategories } from "@/features/settings/manage-categories";

export const Route = createFileRoute("/_app/settings/categories")({ component: ManageCategories });
