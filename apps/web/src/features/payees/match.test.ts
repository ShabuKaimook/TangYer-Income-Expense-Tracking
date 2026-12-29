import { expect, test } from "bun:test";
import { findPayee } from "@/features/payees/match";
import type { Payee } from "@/features/payees/types";
import type { CategoryKind } from "@/lib/categories";

const make = (name: string, kind: CategoryKind = "expense"): Payee => ({
  id: name,
  name,
  accountMasked: null,
  category: { id: `${kind}-1`, kind, name: "x", icon: "bag", color: "blue" },
});
const find = (names: Payee[], typed: string, kind: CategoryKind = "expense") => findPayee(names, typed, kind)?.name ?? null;

test("finds a saved name inside a longer one, ignoring marks, spaces and capitals", () => {
  expect(find([make("แมคโคร")], "บจก. สยามแม็คโคร")).toBe("แมคโคร");
  expect(find([make("7-Eleven")], "7 ELEVEN สาขา 123")).toBe("7-Eleven");
  expect(find([make("แมคโคร")], "แมค")).toBeNull();
  expect(find([make("แมคโคร")], "")).toBeNull();
});

test("the longest name wins, and only in the same type", () => {
  const names = [make("แมคโคร"), make("แมคโคร เฟรช"), make("สมชาย", "income")];
  expect(find(names, "แมคโคร เฟรช เชียงใหม่")).toBe("แมคโคร เฟรช");
  expect(find(names, "สมชาย")).toBeNull();
  expect(find(names, "สมชาย", "income")).toBe("สมชาย");
});

test("keeps Thai vowels, so different words stay different", () => {
  expect(find([make("กา")], "กี")).toBeNull();
});
