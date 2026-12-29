import { Bar, BarChart, ResponsiveContainer, YAxis } from "recharts";
import { formatBaht } from "@/lib/money";
import { text } from "@/lib/text";
import { cn } from "@/lib/utils";

export type MonthTotal = {
  /** `2026-12` */
  month: string;
  /** Short label under the bars, such as ธ.ค. */
  label: string;
  incomeSatang: number;
  expenseSatang: number;
};

type MonthlyChartProps = {
  months: MonthTotal[];
  selected: string;
  onSelect: (month: string) => void;
};

function Legend() {
  return (
    <div className="flex gap-3 text-sm">
      <span className="flex items-center gap-1.5">
        <i className="size-2.5 rounded-sm bg-income" />
        {text.incomeShort}
      </span>
      <span className="flex items-center gap-1.5">
        <i className="size-2.5 rounded-sm bg-expense" />
        {text.expenseShort}
      </span>
    </div>
  );
}

/** Recharts draws the bars. Real buttons on top make every month tappable and readable by a screen reader. */
export function MonthlyChart({ months, selected, onSelect }: MonthlyChartProps) {
  const current = months.find(({ month }) => month === selected);
  const corner = months.length > 6 ? 3 : 6;
  const radius: [number, number, number, number] = [corner, corner, 0, 0];
  return (
    <div className="flex flex-col gap-3">
      <Legend />
      <div className="relative h-44">
        <div className="absolute inset-0 flex">
          {months.map(({ month }) => (
            <div key={month} className={cn("flex-1 rounded-xl", month === selected && "bg-secondary")} />
          ))}
        </div>
        <div aria-hidden className="absolute inset-x-0 top-2 bottom-8">
          <ResponsiveContainer>
            <BarChart data={months} margin={{ top: 0, right: 0, bottom: 0, left: 0 }} barGap={2} barCategoryGap="22%" accessibilityLayer={false}>
              <YAxis hide domain={[0, "dataMax"]} />
              <Bar dataKey="incomeSatang" fill="var(--color-income)" radius={radius} maxBarSize={18} isAnimationActive={false} />
              <Bar dataKey="expenseSatang" fill="var(--color-expense)" radius={radius} maxBarSize={18} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="absolute inset-0 flex">
          {months.map(({ month, label, incomeSatang, expenseSatang }) => (
            <button
              key={month}
              type="button"
              onClick={() => onSelect(month)}
              aria-pressed={month === selected}
              aria-label={`${label} ${text.income} ${formatBaht(incomeSatang)} ${text.expense} ${formatBaht(expenseSatang)}`}
              className={cn(
                "flex min-w-0 flex-1 items-end justify-center rounded-xl pb-1.5 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring",
                month === selected ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {current && (
        <div aria-live="polite" className="flex flex-wrap justify-between gap-x-3 border-t pt-3 text-sm">
          <b className="font-semibold">{current.label}</b>
          <span>
            {text.incomeShort} {formatBaht(current.incomeSatang)}
          </span>
          <span>
            {text.expenseShort} {formatBaht(current.expenseSatang)}
          </span>
        </div>
      )}
    </div>
  );
}
