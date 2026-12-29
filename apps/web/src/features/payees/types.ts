import type { Category } from "@/lib/categories";

/** Who the user often pays or gets money from, and the category it always belongs to. */
export type Payee = {
  id: string;
  name: string;
  /** Only the digits a slip shows. null when the name is enough. */
  accountMasked: string | null;
  category: Category;
};

export type PayeeInput = Pick<Payee, "name" | "accountMasked"> & { categoryId: string };
