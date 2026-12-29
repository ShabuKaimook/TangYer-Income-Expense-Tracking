import { expect, test } from "bun:test";
import { type Category, checkCategoryName, cleanCategoryName, pickableColors, pickableIcons } from "@/lib/categories";

const food: Category = { id: "1", kind: "expense", name: "Food", icon: "utensils", color: "orange" };

test("needs a name", () => {
  expect(checkCategoryName("   ", "expense", [])).not.toBeNull();
  expect(checkCategoryName("อาหาร", "expense", [])).toBeNull();
});

test("blocks the same name in the same type, ignoring spaces and case", () => {
  expect(checkCategoryName("  food ", "expense", [food])).not.toBeNull();
  expect(checkCategoryName("food", "income", [food])).toBeNull();
});

test("a category does not clash with itself when edited", () => {
  expect(checkCategoryName("Food", "expense", [food], "1")).toBeNull();
});

test("limits the length", () => {
  expect(checkCategoryName("ก".repeat(30), "expense", [])).toBeNull();
  expect(checkCategoryName("ก".repeat(31), "expense", [])).not.toBeNull();
});

test("cleans spaces", () => expect(cleanCategoryName("  ของ   ใช้ ")).toBe("ของ ใช้"));

test("transfer's icon and color cannot be picked", () => {
  expect(pickableIcons).not.toContain("transfer");
  expect(pickableColors).not.toContain("gray");
});
