import { type FormEvent, type KeyboardEvent, useId, useRef, useState } from "react";
import { CategoryField } from "@/components/shared/category";
import { MoneyInput } from "@/components/shared/money-input";
import { SectionLabel } from "@/components/shared/page";
import { SummaryCard } from "@/components/shared/summary-card";
import { BudgetBar } from "@/components/shared/summary-bars";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { type BudgetCheck, checkBudget, toBudget, toDraft } from "@/features/budgets/draft";
import { useSaveBudget } from "@/features/budgets/queries";
import type { Budget } from "@/features/budgets/types";
import type { Category } from "@/lib/categories";
import { formatBaht } from "@/lib/money";
import { text } from "@/lib/text";

const copy = text.budgetPage;

/** Room for `9,999,999.99`. */
const MAX_LENGTH = 12;

/** Card and save button on the left on desktop, categories on the right. */
export const budgetLayout = "flex flex-col gap-4 lg:grid lg:grid-cols-5 lg:grid-rows-[auto_1fr] lg:gap-x-6";
export const budgetListArea = "lg:col-span-3 lg:col-start-3 lg:row-span-2 lg:row-start-1";

const restLabel = ({ problem, unassignedSatang }: BudgetCheck) => {
  if (problem === "monthMissing") return text.noBudget;
  if (problem === "over") return copy.over(formatBaht(-unassignedSatang));
  return unassignedSatang === 0 ? copy.allAssigned : copy.unassigned(formatBaht(unassignedSatang));
};

type BudgetFormProps = {
  month: string;
  /** Only read once. A refetch does not touch what the person typed. */
  budget: Budget | null;
  categories: Category[];
  spentSatang: ReadonlyMap<string, number>;
  onSaved: () => void;
};

export const BudgetForm = ({ month, budget, categories, spentSatang, onSaved }: BudgetFormProps) => {
  const [draft, setDraft] = useState(() =>
    toDraft(
      budget,
      categories.map(({ id }) => id),
    ),
  );
  const [firstTime] = useState(budget === null);
  const [tried, setTried] = useState(false);
  const monthInput = useRef<HTMLInputElement>(null);
  const errorId = useId();
  const save = useSaveBudget();

  const check = checkBudget(draft);
  const over = check.problem === "over";
  const missing = check.problem === "monthMissing" && tried;
  const error = over
    ? copy.overError(formatBaht(-check.unassignedSatang))
    : missing
      ? copy.monthMissing
      : save.isError
        ? copy.saveFailed
        : null;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (save.isPending) return;
    setTried(true);
    // The card shows what is wrong, also when the phone keyboard covers the save button.
    if (check.problem) return monthInput.current?.focus();
    save.mutate(toBudget(month, draft), { onSuccess: onSaved });
  };

  /** Enter goes to the next amount, and saves from the last one. */
  const moveOn = (event: KeyboardEvent<HTMLFormElement>) => {
    if (event.key !== "Enter" || !(event.target instanceof HTMLInputElement)) return;
    event.preventDefault();
    const inputs = [...event.currentTarget.querySelectorAll("input")];
    const next = inputs[inputs.indexOf(event.target) + 1];
    if (next) next.focus();
    else event.currentTarget.requestSubmit();
  };

  return (
    <form noValidate onSubmit={submit} onKeyDown={moveOn} className={budgetLayout}>
      <div className="flex flex-col gap-3 lg:col-span-2">
        {firstTime && <p className="px-1 text-muted-foreground">{copy.firstTime}</p>}
        <SummaryCard label={copy.month}>
          <MoneyInput
            ref={monthInput}
            size="lg"
            aria-label={copy.month}
            aria-invalid={over || missing || undefined}
            aria-describedby={over || missing ? errorId : undefined}
            className="mb-3.5 scroll-mt-28 border-transparent"
            enterKeyHint="next"
            maxLength={MAX_LENGTH}
            valueSatang={draft.monthSatang}
            onValueChange={(monthSatang) => setDraft((current) => ({ ...current, monthSatang }))}
          />
          <BudgetBar
            usedSatang={check.assignedSatang}
            totalSatang={draft.monthSatang ?? 0}
            startLabel={copy.assigned(formatBaht(check.assignedSatang))}
            endLabel={restLabel(check)}
          />
        </SummaryCard>
      </div>

      <section className={budgetListArea}>
        <SectionLabel>{copy.split}</SectionLabel>
        <Card className="divide-y">
          {categories.map((category, index) => {
            const amount = draft.categories[category.id] ?? null;
            const spent = spentSatang.get(category.id) ?? 0;
            const overspent = Boolean(amount) && spent > (amount ?? 0);
            return (
              <CategoryField
                key={category.id}
                category={category}
                detail={overspent ? copy.overspent(formatBaht(spent)) : copy.spent(formatBaht(spent))}
                error={overspent}
              >
                <MoneyInput
                  size="sm"
                  aria-label={copy.categoryBudget(category.name)}
                  // Keeps the focused input clear of the save bar.
                  className="scroll-mb-56 lg:scroll-mb-8"
                  enterKeyHint={index === categories.length - 1 ? "done" : "next"}
                  maxLength={MAX_LENGTH}
                  valueSatang={amount}
                  onValueChange={(value) =>
                    setDraft((current) => ({
                      ...current,
                      categories: { ...current.categories, [category.id]: value },
                    }))
                  }
                />
              </CategoryField>
            );
          })}
        </Card>
        <p className="px-1 pt-3 text-sm text-muted-foreground">{copy.staysInUse}</p>
      </section>

      {/* Phones: runs down behind the bottom bar, whose space the page already leaves with pb-32. */}
      <div className="sticky bottom-0 z-20 -mx-4 -mb-32 bg-card shadow-menu lg:top-8 lg:bottom-auto lg:col-span-2 lg:m-0 lg:self-start lg:bg-transparent lg:shadow-none">
        <div className="pb-safe">
          <div className="flex flex-col gap-2 px-4 pt-3 pb-24 lg:p-0">
            {error && (
              <p id={errorId} role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" block disabled={over} loading={save.isPending}>
              {copy.save}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
};
