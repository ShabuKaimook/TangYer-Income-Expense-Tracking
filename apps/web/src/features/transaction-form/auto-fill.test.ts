import { expect, test } from "bun:test";
import type { Payee } from "@/features/payees/types";
import { autoFill, type Filled } from "@/features/transaction-form/auto-fill";
import { emptyDraft } from "@/features/transaction-form/draft";
import type { CategoryKind } from "@/lib/categories";

const make = (name: string, id: string, kind: CategoryKind): Payee => ({
  id: name + kind,
  name,
  accountMasked: null,
  category: { id, kind, name: id, icon: "bag", color: "blue" },
});
const payees = [make("แมคโคร", "food", "expense"), make("บริษัท", "salary", "income"), make("สมชาย", "food", "expense"), make("สมชาย", "extra", "income")];
const start: Filled = { draft: emptyDraft(new Date()), filledBy: null };
const type = (state: Filled, name: string, locked = false) => autoFill({ ...state, draft: { ...state.draft, name } }, payees, locked);
const short = ({ draft }: Filled) => [draft.type, draft.categoryId];

test("a saved name fills in the category, and the type when it is still free", () => {
  expect(short(type(start, "สยามแม็คโคร"))).toEqual(["expense", "food"]);
  expect(short(type(start, "บริษัท ก"))).toEqual(["income", "salary"]);
  expect(short(type(start, "บริษัท ก", true))).toEqual(["expense", null]);
  expect(short(type(start, "ร้านอื่น"))).toEqual(["expense", null]);
});

test("changing the name takes back what it filled in", () => {
  const filled = type(start, "แมคโคร");
  expect(short(type(filled, "แมคโ"))).toEqual(["expense", null]);
  expect(short(type(filled, "บริษัท"))).toEqual(["income", "salary"]);
});

test("never replaces a category the person chose, and leaves transfers alone", () => {
  const chosen: Filled = { draft: { ...start.draft, categoryId: "mine" }, filledBy: null };
  expect(short(type(chosen, "แมคโคร"))).toEqual(["expense", "mine"]);
  expect(short(type({ ...start, draft: { ...start.draft, type: "transfer" } }, "แมคโคร"))).toEqual(["transfer", null]);
});

test("a name saved as both follows the type, and is not guessed without one", () => {
  expect(short(type(start, "สมชาย"))).toEqual(["expense", "food"]);
  expect(short(type({ ...start, draft: { ...start.draft, type: "income" } }, "สมชาย"))).toEqual(["income", "extra"]);
  expect(short(type({ ...start, draft: { ...start.draft, type: null } }, "สมชาย"))).toEqual([null, null]);
});
