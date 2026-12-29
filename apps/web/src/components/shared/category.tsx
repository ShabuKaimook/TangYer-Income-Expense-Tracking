import type { ReactNode } from "react";
import { Progress } from "@/components/ui/progress";
import { categoryColors, type CategoryLook, categoryIcons } from "@/lib/categories";
import { formatBaht, percentOf } from "@/lib/money";
import { text } from "@/lib/text";
import { cn } from "@/lib/utils";

const tiles = {
  sm: "size-8 rounded-lg [&_svg]:size-4",
  md: "size-10 rounded-xl [&_svg]:size-5",
  lg: "size-16 rounded-2xl [&_svg]:size-8",
} as const;

type CategoryIconProps = { look: Pick<CategoryLook, "icon" | "color">; size?: keyof typeof tiles };

export function CategoryIcon({ look, size = "md" }: CategoryIconProps) {
  const { icon: Icon } = categoryIcons[look.icon];
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center transition-colors",
        tiles[size],
        categoryColors[look.color].tile,
      )}
    >
      <Icon aria-hidden />
    </span>
  );
}

type CategoryRowProps = {
  category: CategoryLook;
  amountSatang: number;
  /** Compare with a budget (null when there is none), or show the share of a total. */
  compare: { budgetSatang: number | null } | { totalSatang: number };
};

const compareWith = (amount: number, compare: CategoryRowProps["compare"]) => {
  if ("totalSatang" in compare) {
    const percent = percentOf(amount, compare.totalSatang);
    return { percent, detail: `${percent}%`, over: false };
  }
  const budget = compare.budgetSatang;
  if (budget === null) return { percent: 0, detail: text.noBudget, over: false };
  if (amount > budget) return { percent: 100, detail: text.overBy(formatBaht(amount - budget)), over: true };
  return { percent: percentOf(amount, budget), detail: text.budgetOf(formatBaht(budget)), over: false };
};

export function CategoryRow({ category, amountSatang, compare }: CategoryRowProps) {
  const { percent, detail, over } = compareWith(amountSatang, compare);
  return (
    <div className="flex items-center gap-3 px-3 py-3">
      <CategoryIcon look={category} />
      <div className="min-w-0 flex-1">
        <div className="flex justify-between gap-3">
          <span className="truncate">{category.name}</span>
          <b className="font-semibold">{formatBaht(amountSatang)}</b>
        </div>
        <div className="flex items-center gap-3">
          <Progress
            className="min-w-0 flex-1"
            value={percent}
            tone={over ? "over" : "income"}
            label={`${category.name} ${detail}`}
          />
          <span className={cn("shrink-0 text-sm", "text-right", "totalSatang" in compare ? "w-10" : "min-w-20", over ? "text-destructive" : "text-muted-foreground")}>{detail}</span>
        </div>
      </div>
    </div>
  );
}

type CategoryFieldProps = { category: CategoryLook; detail: string; error?: boolean; children: ReactNode };

/** A category with a control on the right, such as its budget input. */
export function CategoryField({ category, detail, error = false, children }: CategoryFieldProps) {
  return (
    <div className="flex items-center gap-3 px-3 py-2.5">
      <CategoryIcon look={category} />
      <div className="min-w-0 flex-1">
        <p className="truncate">{category.name}</p>
        <p className={cn("text-sm", error ? "text-destructive" : "text-muted-foreground")}>{detail}</p>
      </div>
      <div className="w-28 shrink-0">{children}</div>
    </div>
  );
}
