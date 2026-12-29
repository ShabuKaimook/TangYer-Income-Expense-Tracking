import type { CategoryValues } from "@/modules/categories/categories.repository";

/** Every new user gets their own copy, so they can edit them freely. */
export const defaultCategories: CategoryValues[] = [
  { kind: "expense", name: "อาหาร", icon: "utensils", color: "orange" },
  { kind: "expense", name: "เดินทาง", icon: "car", color: "blue" },
  { kind: "expense", name: "ของใช้", icon: "bag", color: "pink" },
  { kind: "expense", name: "บ้านและบิล", icon: "house", color: "indigo" },
  { kind: "expense", name: "บันเทิง", icon: "ticket", color: "purple" },
  { kind: "expense", name: "สุขภาพ", icon: "heart", color: "teal" },
  { kind: "income", name: "เงินเดือน", icon: "cash", color: "green" },
  { kind: "income", name: "รายได้เสริม", icon: "work", color: "lime" },
];
