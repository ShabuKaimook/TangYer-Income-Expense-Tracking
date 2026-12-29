import type { ReactNode } from "react";
import { Progress } from "@/components/ui/progress";
import { formatBaht, percentOf } from "@/lib/money";
import { text } from "@/lib/text";

type SummaryCardProps = {
  label: string;
  /** The main number. Leave out when the card holds an input instead. */
  value?: string;
  action?: ReactNode;
  children?: ReactNode;
};

/** The green card at the top of a page. Use one per page. */
export function SummaryCard({ label, value, action, children }: SummaryCardProps) {
  return (
    <section
      aria-label={label}
      className="relative isolate overflow-hidden rounded-2xl bg-primary p-4 text-primary-foreground sm:p-5"
    >
      <div className="absolute -top-24 -right-24 -z-10 size-48 rounded-full bg-foreground/10" />
      <div className="flex min-h-6 items-center justify-between gap-3">
        <p className="text-sm font-medium">{label}</p>
        {action}
      </div>
      {value && <p className="mt-0.5 text-3xl font-semibold">{value}</p>}
      {children && <div className="mt-3">{children}</div>}
    </section>
  );
}

/** Small dark label inside the summary card, such as "รับ +฿28,500". */
export function SummaryStat({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex gap-1.5 rounded-lg bg-foreground/20 px-2.5 py-1 text-sm">
      {label}
      <b className="font-semibold">{value}</b>
    </span>
  );
}

type BudgetBarProps = { usedSatang: number; totalSatang: number; startLabel: string; endLabel: string };

/** How much of a budget is used. Turns pink when it is over. */
export function BudgetBar({ usedSatang, totalSatang, startLabel, endLabel }: BudgetBarProps) {
  return (
    <div className="flex flex-col gap-2 text-sm">
      <Progress
        surface="hero"
        size="md"
        value={percentOf(usedSatang, totalSatang)}
        tone={usedSatang > totalSatang ? "over" : "income"}
        label={startLabel}
      />
      <div className="flex justify-between gap-3">
        <span>{startLabel}</span>
        <span className="font-medium">{endLabel}</span>
      </div>
    </div>
  );
}

/** Income and expense on the same scale. */
export function IncomeExpenseBars({ incomeSatang, expenseSatang }: { incomeSatang: number; expenseSatang: number }) {
  const most = Math.max(incomeSatang, expenseSatang);
  const rows = [
    { label: text.incomeShort, amount: incomeSatang, tone: "income" },
    { label: text.expenseShort, amount: expenseSatang, tone: "expense" },
  ] as const;
  return (
    <div className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1.5 text-sm">
      {rows.map(({ label, amount, tone }) => (
        <div key={tone} className="contents">
          <span>{label}</span>
          <Progress surface="hero" size="md" tone={tone} value={percentOf(amount, most)} label={label} />
          <b className="text-right font-semibold">{formatBaht(amount)}</b>
        </div>
      ))}
    </div>
  );
}
