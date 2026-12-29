import { createFileRoute } from "@tanstack/react-router";
import { CategoriesPage } from "@/features/categories/categories-page";
import { parseCategoriesSearch } from "@/features/categories/search";

const CategoriesRoute = () => {
  const { tab = "expense" } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <CategoriesPage
      kind={tab}
      onKindChange={(kind) =>
        navigate({ search: kind === "income" ? { tab: kind } : {}, replace: true, resetScroll: false })
      }
    />
  );
};

export const Route = createFileRoute("/_app/categories/")({
  validateSearch: parseCategoriesSearch,
  component: CategoriesRoute,
});
