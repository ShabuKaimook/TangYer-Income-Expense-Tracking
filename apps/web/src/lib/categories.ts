import {
  ArrowLeftRight,
  BookOpen,
  Briefcase,
  Banknote,
  Bus,
  Car,
  Coffee,
  Dumbbell,
  Fuel,
  Gamepad2,
  Gift,
  GraduationCap,
  Heart,
  House,
  type LucideIcon,
  PawPrint,
  PiggyBank,
  Pill,
  Plane,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Ticket,
  Utensils,
  Zap,
} from "lucide-react";
import { text } from "@/lib/text";

/** What a person can choose. The database stores the key. */
export const categoryIcons = {
  utensils: { icon: Utensils, label: "อาหาร" },
  coffee: { icon: Coffee, label: "กาแฟ" },
  bag: { icon: ShoppingBag, label: "ช้อปปิ้ง" },
  cart: { icon: ShoppingCart, label: "ซูเปอร์มาร์เก็ต" },
  shirt: { icon: Shirt, label: "เสื้อผ้า" },
  gift: { icon: Gift, label: "ของขวัญ" },
  house: { icon: House, label: "บ้าน" },
  zap: { icon: Zap, label: "ค่าไฟ" },
  phone: { icon: Smartphone, label: "มือถือ" },
  car: { icon: Car, label: "รถยนต์" },
  bus: { icon: Bus, label: "รถสาธารณะ" },
  fuel: { icon: Fuel, label: "น้ำมัน" },
  plane: { icon: Plane, label: "ท่องเที่ยว" },
  ticket: { icon: Ticket, label: "บันเทิง" },
  game: { icon: Gamepad2, label: "เกม" },
  heart: { icon: Heart, label: "สุขภาพ" },
  pill: { icon: Pill, label: "ยา" },
  gym: { icon: Dumbbell, label: "ออกกำลังกาย" },
  school: { icon: GraduationCap, label: "การศึกษา" },
  book: { icon: BookOpen, label: "หนังสือ" },
  pet: { icon: PawPrint, label: "สัตว์เลี้ยง" },
  cash: { icon: Banknote, label: "เงินสด" },
  work: { icon: Briefcase, label: "งาน" },
  savings: { icon: PiggyBank, label: "เงินออม" },
  transfer: { icon: ArrowLeftRight, label: "โอน" },
} satisfies Record<string, { icon: LucideIcon; label: string }>;

/** Class names are written in full so Tailwind can find them. Red is kept for problems. */
export const categoryColors = {
  orange: { tile: "bg-cat-orange-soft text-cat-orange", label: "ส้ม" },
  blue: { tile: "bg-cat-blue-soft text-cat-blue", label: "ฟ้า" },
  pink: { tile: "bg-cat-pink-soft text-cat-pink", label: "ชมพู" },
  indigo: { tile: "bg-cat-indigo-soft text-cat-indigo", label: "คราม" },
  purple: { tile: "bg-cat-purple-soft text-cat-purple", label: "ม่วง" },
  teal: { tile: "bg-cat-teal-soft text-cat-teal", label: "เขียวน้ำทะเล" },
  green: { tile: "bg-cat-green-soft text-cat-green", label: "เขียว" },
  lime: { tile: "bg-cat-lime-soft text-cat-lime", label: "เขียวมะนาว" },
  gray: { tile: "bg-cat-gray-soft text-cat-gray", label: "เทา" },
} as const;

export type CategoryIconKey = keyof typeof categoryIcons;
export type CategoryColorKey = keyof typeof categoryColors;
export type CategoryKind = "expense" | "income";

export type Category = {
  id: string;
  kind: CategoryKind;
  name: string;
  icon: CategoryIconKey;
  color: CategoryColorKey;
};

export type CategoryLook = Pick<Category, "name" | "icon" | "color">;

/** Transfers have no category, but the row still needs a name and an icon. */
export const transferLook: CategoryLook = { name: text.transferBetween, icon: "transfer", color: "gray" };

const isKey = <T extends object>(object: T, key: string): key is Extract<keyof T, string> => key in object;

/** Gray and the transfer icon belong to transfers. */
export const pickableIcons = Object.keys(categoryIcons).filter(
  (key): key is CategoryIconKey => isKey(categoryIcons, key) && key !== "transfer",
);
export const pickableColors = Object.keys(categoryColors).filter(
  (key): key is CategoryColorKey => isKey(categoryColors, key) && key !== "gray",
);

export const CATEGORY_NAME_MAX = 30;

export const cleanCategoryName = (name: string) => name.trim().replace(/\s+/g, " ");

/** Returns what is wrong, or null. The same name is fine once for income and once for expense. */
export const checkCategoryName = (
  name: string,
  kind: CategoryKind,
  existing: readonly Category[],
  ownId?: string,
): string | null => {
  const clean = cleanCategoryName(name);
  if (!clean) return text.categoryForm.nameMissing;
  if ([...clean].length > CATEGORY_NAME_MAX) return text.categoryForm.nameTooLong(CATEGORY_NAME_MAX);
  const taken = existing.some(
    (item) => item.id !== ownId && item.kind === kind && item.name.toLowerCase() === clean.toLowerCase(),
  );
  return taken ? text.categoryForm.nameTaken : null;
};
