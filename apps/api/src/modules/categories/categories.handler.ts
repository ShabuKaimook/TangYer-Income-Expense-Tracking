import type { WithId, WithUser } from "@/lib/http";
import type { CategoryValues } from "@/modules/categories/categories.repository";
import type { CategoriesService } from "@/modules/categories/categories.service";

export const createCategoriesHandler = (categories: CategoriesService) => ({
  list: ({ userId }: WithUser) => categories.list(userId),
  create: ({ userId, body }: WithUser & { body: CategoryValues }) => categories.create(userId, body),
  update: ({ userId, params, body }: WithId & { body: CategoryValues }) => categories.update(userId, params.id, body),
});

export type CategoriesHandler = ReturnType<typeof createCategoriesHandler>;
