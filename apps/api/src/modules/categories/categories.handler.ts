import type { WithId, WithUser } from "@/lib/http";
import type { CategoryValues } from "@/modules/categories/categories.repository";
import type { CategoriesService } from "@/modules/categories/categories.service";

export const createCategoriesHandler = (categories: CategoriesService) => {
  const list = ({ userId }: WithUser) => categories.list(userId);

  const create = ({ userId, body }: WithUser & { body: CategoryValues }) => categories.create(userId, body);

  const update = ({ userId, params, body }: WithId & { body: CategoryValues }) =>
    categories.update(userId, params.id, body);

  return { list, create, update };
};

export type CategoriesHandler = ReturnType<typeof createCategoriesHandler>;
