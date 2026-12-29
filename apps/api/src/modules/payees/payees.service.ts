import { isUniqueError } from "@/db/errors";
import { AppError, notFound } from "@/lib/errors";
import { cleanMaskedNumber } from "@/lib/masked-number";
import type { CategoriesService } from "@/modules/categories/categories.service";
import type { PayeesRepository, PayeeValues } from "@/modules/payees/payees.repository";

type Needs = { payees: PayeesRepository; categories: Pick<CategoriesService, "list"> };

export const createPayeesService = ({ payees, categories }: Needs) => {
  const list = payees.list;

  const get = async (userId: string, id: string) => {
    const payee = await payees.find(userId, id);
    if (!payee) throw notFound("Payee");
    return payee;
  };

  /** The category decides if it is income or expense. */
  const toRow = async (userId: string, values: PayeeValues) => {
    const name = values.name.trim().replace(/\s+/g, " ");
    if (!name) throw new AppError("invalid", "The name is required");
    const category = (await categories.list(userId)).find(({ id }) => id === values.categoryId);
    if (!category) throw new AppError("invalid", "Unknown category");
    const accountMasked = values.accountMasked?.trim() ? cleanMaskedNumber(values.accountMasked) : null;
    return { name, accountMasked, categoryId: category.id, kind: category.kind };
  };

  const nameTaken = (error: unknown): never => {
    if (isUniqueError(error)) throw new AppError("conflict", "This name is already saved for this type");
    throw error;
  };

  const create = async (userId: string, values: PayeeValues) => {
    const row = await toRow(userId, values);
    return get(userId, await payees.create(userId, row).catch(nameTaken));
  };

  const update = async (userId: string, id: string, values: PayeeValues) => {
    await get(userId, id);
    await payees.update(userId, id, await toRow(userId, values)).catch(nameTaken);
    return get(userId, id);
  };

  /** Transactions keep their category. */
  const remove = async (userId: string, id: string) => {
    if (!(await payees.remove(userId, id))) throw notFound("Payee");
  };

  return { list, create, update, remove };
};

export type PayeesService = ReturnType<typeof createPayeesService>;
