import { isUniqueError } from "@/db/errors";
import { AppError, notFound } from "@/lib/errors";
import type { CategoriesRepository, CategoryKind, CategoryValues } from "@/modules/categories/categories.repository";

const NAME_MAX = 30;

const clean = (values: CategoryValues): CategoryValues => {
  const name = values.name.trim().replace(/\s+/g, " ");
  if (!name || [...name].length > NAME_MAX) throw new AppError("invalid", `The name needs 1 to ${NAME_MAX} characters`);
  return { ...values, name };
};

const nameTaken = (error: unknown): never => {
  if (isUniqueError(error)) throw new AppError("conflict", "A category of this type already has this name");
  throw error;
};

export const createCategoriesService = (categories: CategoriesRepository) => {
  const get = async (userId: string, id: string) => {
    const category = await categories.find(userId, id);
    if (!category) throw notFound("Category");
    return category;
  };
  return {
    list: categories.list,
    get,
    /** For a category named inside another request. */
    requireOwn: async (userId: string, id: string, kind: CategoryKind) => {
      if ((await categories.find(userId, id))?.kind !== kind) throw new AppError("invalid", `Unknown ${kind} category`);
    },
    create: (userId: string, values: CategoryValues) => categories.create(userId, clean(values)).catch(nameTaken),
    update: async (userId: string, id: string, values: CategoryValues) => {
      const { kind, ...rest } = clean(values);
      const current = await get(userId, id);
      // Its old transactions would move between income and expense.
      if (current.kind !== kind) throw new AppError("invalid", "The type of a category cannot change");
      return (await categories.update(userId, id, rest).catch(nameTaken)) ?? current;
    },
  };
};

export type CategoriesService = ReturnType<typeof createCategoriesService>;
