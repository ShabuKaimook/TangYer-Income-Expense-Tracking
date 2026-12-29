import type { ReactNode } from "react";
import { Progress } from "@/components/ui/progress";
import { categories, type CategoryKey } from "@/lib/categories";
import { formatBaht, percentOf } from "@/lib/money";
import { text } from "@/lib/text";
import { cn } from "@/lib/utils";

const tiles = { sm: "size-8 rounded-lg [&_svg]:size-4", md: "size-10 rounded-xl [&_svg]:size-5" } as const;

export function CategoryIcon({ category, size = "md" }: { category: CategoryKey; size?: keyof typeof tiles }) {
  const { icon: Icon, tile } = categories[category];
  return (
    <span className={cn("flex shrink-0 items-center justify-center", tiles[size], tile)}>
      <Icon aria-hidden />
    </span>
  );
}

type CategoryRowProps = {
  category: CategoryKey;
  amountSatang: number;
  /** Compare with a budget, or show the share of a total. */
  compare: { budgetSatang: number } | { totalSatang: number };
};

export function CategoryRow({ category, amountSatang, compare }: CategoryRowProps) {
  const hasBudget = "budgetSatang" in compare;
  const limit = hasBudget ? compare.budgetSatang : compare.totalSatang;
  const percent = percentOf(amountSatang, limit);
  const over = hasBudget && amountSatang > limit;
  const { label } = categories[category];
  const detail = !hasBudget
    ? `${percent}%`
    : over
      ? text.overBy(formatBaht(amountSatang - limit))
      : text.budgetOf(formatBaht(limit));
  return (
    <div className="flex items-center gap-3 px-3 py-3">
      <CategoryIcon category={category} />
      <div className="min-w-0 flex-1">
        <div className="flex justify-between gap-3">
          <span className="truncate">{label}</span>
          <b className="font-semibold">{formatBaht(amountSatang)}</b>
        </div>
        <div className="flex items-center gap-3">
          <Progress className="flex-1" value={over ? 100 : percent} tone={over ? "over" : "income"} label={`${label} ${detail}`} />
          <span className={cn("text-sm", over ? "text-destructive" : "text-muted-foreground")}>{detail}</span>
        </div>
      </div>
    </div>
  );
}

/** A category with a control on the right, such as its budget input. */
export function CategoryField({ category, detail, error, children }: { category: CategoryKey; detail: string; error?: boolean; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 px-3 py-2.5">
      <CategoryIcon category={category} />
      <div className="min-w-0 flex-1">
        <p className="truncate">{categories[category].label}</p>
        <p className={cn("text-sm", error ? "text-destructive" : "text-muted-foreground")}>{detail}</p>
      </div>
      <div className="w-28 shrink-0">{children}</div>
    </div>
  );
}
