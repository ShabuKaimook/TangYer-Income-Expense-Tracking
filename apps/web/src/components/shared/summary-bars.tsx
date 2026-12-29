import { Progress } from "@/components/ui/progress";
import { formatBaht, percentOf } from "@/lib/money";
import { text } from "@/lib/text";

type BudgetBarProps = { usedSatang: number; totalSatang: number; startLabel: string; endLabel: string };

/** How much of a budget is used. Turns pink when it is over. */
export const BudgetBar = ({ usedSatang, totalSatang, startLabel, endLabel }: BudgetBarProps) => {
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
};

/** Income and expense on the same scale. */
export const IncomeExpenseBars = ({ incomeSatang, expenseSatang }: { incomeSatang: number; expenseSatang: number }) => {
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
};
