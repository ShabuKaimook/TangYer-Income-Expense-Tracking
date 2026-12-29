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

export const createCategoriesService = (repo: CategoriesRepository) => {
  const get = async (userId: string, id: string) => {
    const category = await repo.find(userId, id);
    if (!category) throw notFound("Category");
    return category;
  };

  const list = repo.list;

  /** For a category named inside another request. */
  const requireOwn = async (userId: string, id: string, kind: CategoryKind) => {
    if ((await repo.find(userId, id))?.kind !== kind) throw new AppError("invalid", `Unknown ${kind} category`);
  };

  const create = (userId: string, values: CategoryValues) => repo.create(userId, clean(values)).catch(nameTaken);

  const update = async (userId: string, id: string, values: CategoryValues) => {
    const { kind, ...rest } = clean(values);
    const current = await get(userId, id);
    // Its old transactions would move between income and expense.
    if (current.kind !== kind) throw new AppError("invalid", "The type of a category cannot change");
    return (await repo.update(userId, id, rest).catch(nameTaken)) ?? current;
  };

  return { list, get, requireOwn, create, update };
};

export type CategoriesService = ReturnType<typeof createCategoriesService>;
