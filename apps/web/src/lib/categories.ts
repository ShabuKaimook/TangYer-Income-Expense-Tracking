import {
  ArrowLeftRight,
  Banknote,
  Briefcase,
  Car,
  Heart,
  House,
  type LucideIcon,
  ShoppingBag,
  Ticket,
  Utensils,
} from "lucide-react";

type Category = { label: string; icon: LucideIcon; tile: string };

/** Class names are written in full so Tailwind can find them. */
export const categories = {
  food: { label: "อาหาร", icon: Utensils, tile: "bg-cat-food-soft text-cat-food" },
  transport: { label: "เดินทาง", icon: Car, tile: "bg-cat-transport-soft text-cat-transport" },
  shopping: { label: "ของใช้", icon: ShoppingBag, tile: "bg-cat-shopping-soft text-cat-shopping" },
  home: { label: "บ้านและบิล", icon: House, tile: "bg-cat-home-soft text-cat-home" },
  fun: { label: "บันเทิง", icon: Ticket, tile: "bg-cat-fun-soft text-cat-fun" },
  health: { label: "สุขภาพ", icon: Heart, tile: "bg-cat-health-soft text-cat-health" },
  salary: { label: "เงินเดือน", icon: Banknote, tile: "bg-cat-salary-soft text-cat-salary" },
  extra: { label: "รายได้เสริม", icon: Briefcase, tile: "bg-cat-extra-soft text-cat-extra" },
  transfer: { label: "โอนระหว่างบัญชี", icon: ArrowLeftRight, tile: "bg-cat-transfer-soft text-cat-transfer" },
} satisfies Record<string, Category>;

export type CategoryKey = keyof typeof categories;
export const categoryKeys = Object.keys(categories) as CategoryKey[];
