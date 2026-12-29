import { AnimatePresence, motion } from "motion/react";
import { type FormEvent, type ReactNode, useRef, useState } from "react";
import { MoneyInput } from "@/components/shared/money-input";
import { OptionSelect } from "@/components/shared/option-select";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import type { Account } from "@/features/accounts/types";
import type { Slip } from "@/features/slips/types";
import { autoFill, type Filled } from "@/features/transaction-form/auto-fill";
import { CASH, changeType, type Draft, type FieldName, fieldOrder, readDraft } from "@/features/transaction-form/draft";
import type { Payee } from "@/features/payees/types";
import { SlipImage } from "@/features/transaction-form/slip-image";
import { TypeField } from "@/features/transaction-form/type-field";
import type { Category } from "@/lib/categories";
import { dayKey } from "@/lib/date";
import { useCollapse } from "@/lib/motion";
import { text } from "@/lib/text";
import type { TransactionInput, TransactionType } from "@/lib/transactions";

const t = text.transactionForm;

const accountLabel = ({ bank, accountMasked, accountName }: Account) => {
  const digits = accountMasked.replace(/\D/g, "").slice(-4);
  return digits ? `${bank} ••${digits}` : `${bank} ${accountName}`;
};

type TransactionFormProps = {
  /** Read once. Later changes do not touch what the person typed. */
  initial: Draft;
  categories: readonly Category[];
  accounts: readonly Account[];
  /** Saved names that fill in the type and category. */
  payees: readonly Payee[];
  /** The type is only a starting value, so a saved name may change it. */
  typeIsDefault?: boolean;
  slipImageUrl?: string | null;
  /** What the AI could not read. */
  unread?: Slip["missing"];
  /** The bank of an account that was deleted, so another must be picked. */
  deletedBank?: string | null;
  saveLabel?: string;
  saving: boolean;
  failed: boolean;
  onSave: (input: TransactionInput) => void;
  /** More fields, shown after the note. */
  children?: ReactNode;
};

export const TransactionForm = ({
  initial,
  categories,
  accounts,
  payees,
  typeIsDefault = false,
  slipImageUrl,
  unread = [],
  deletedBank,
  saveLabel = t.save,
  saving,
  failed,
  onSave,
  children,
}: TransactionFormProps) => {
  const [typeLocked, setTypeLocked] = useState(initial.type !== null && !typeIsDefault);
  const [{ draft, filledBy }, setFilled] = useState<Filled>(() =>
    autoFill({ draft: initial, filledBy: null }, payees, typeLocked),
  );
  const [tried, setTried] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const collapse = useCollapse();
  const set = (change: Partial<Draft>) =>
    setFilled((current) => ({ ...current, draft: { ...current.draft, ...change } }));

  const changeName = (name: string) =>
    setFilled((current) => autoFill({ ...current, draft: { ...current.draft, name } }, payees, typeLocked));

  const pickType = (next: TransactionType) => {
    setTypeLocked(true);
    setFilled((current) => autoFill({ draft: changeType(current.draft, next, categories), filledBy: null }, payees, true));
  };

  const pickCategory = (categoryId: string) =>
    setFilled((current) => ({ draft: { ...current.draft, categoryId }, filledBy: null }));

  const now = new Date();
  const { type } = draft;
  const errors = tried ? readDraft(draft, now).errors : {};
  const look = (field: FieldName, warning: string | false | null | undefined) => ({
    error: errors[field],
    hint: warning || undefined,
    className: warning && !errors[field] ? "[&>p]:font-medium [&>p]:text-warning" : undefined,
  });
  const missing = (what: Slip["missing"][number]) => unread.includes(what) && t.unread;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    setTried(true);
    const result = readDraft(draft, new Date());
    if (result.input) return onSave(result.input);
    const first = fieldOrder.find((field) => result.errors[field]);
    const control = form.current?.querySelector<HTMLElement>(`[data-field="${first}"]`);
    control?.focus({ preventScroll: true });
    // The bottom bar covers the page, so the browser's own scrolling can leave the field under it.
    control?.scrollIntoView({ block: "center" });
  };

  return (
    <form ref={form} onSubmit={submit} noValidate className="flex flex-col gap-4 [&_[data-field]]:scroll-mb-36">
      <TypeField
        value={type}
        onValueChange={pickType}
        hint={missing("type") || undefined}
        error={errors.type}
      />

      <div className="flex items-start gap-3">
        {slipImageUrl && <SlipImage url={slipImageUrl} />}
        <div className="min-w-0 flex-1">
          <Field label={t.amount} {...look("amount", missing("amount"))}>
            <MoneyInput
              data-field="amount"
              size="lg"
              valueSatang={draft.amountSatang}
              onValueChange={(amountSatang) => set({ amountSatang })}
            />
          </Field>
        </div>
      </div>

      <div>
        <Field label={type ? t.party[type] : text.name} error={errors.name}>
          <Input
            data-field="name"
            value={draft.name}
            onChange={(event) => changeName(event.target.value)}
            placeholder={type ? t.partyExample[type] : undefined}
            autoComplete="off"
          />
        </Field>
        <AnimatePresence initial={false}>
          {type !== "transfer" && (
            // The room on each side keeps the focus ring from being cut off.
            <motion.div key="category" {...collapse} className="-mx-1 -mb-1 overflow-hidden px-1">
              <div className="pt-4 pb-1">
                <Field label={t.category} hint={filledBy ? t.filledBy(filledBy.name) : undefined} error={errors.category}>
                  <OptionSelect
                    data-field="category"
                    options={categories.filter(({ kind }) => kind === type).map(({ id, name }) => ({ value: id, label: name }))}
                    value={draft.categoryId ?? undefined}
                    onValueChange={(categoryId) => categoryId && pickCategory(categoryId)}
                    placeholder={type ? t.pickCategory : t.pickTypeFirst}
                    disabled={!type}
                  />
                </Field>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label={t.slipDate} {...look("date", missing("date"))}>
          <Input
            data-field="date"
            type="date"
            max={dayKey(now)}
            value={draft.date}
            onChange={(event) => set({ date: event.target.value })}
            className="appearance-none"
          />
        </Field>
        <Field label={t.time} {...look("time", missing("date"))}>
          <Input
            data-field="time"
            type="time"
            value={draft.time}
            onChange={(event) => set({ time: event.target.value })}
            className="appearance-none"
          />
        </Field>
      </div>

      <Field label={t.account} {...look("account", deletedBank && t.accountDeleted(deletedBank))}>
        <OptionSelect
          data-field="account"
          options={[
            ...accounts.map((account) => ({ value: account.id, label: accountLabel(account) })),
            { value: CASH, label: text.cash },
          ]}
          value={draft.account || undefined}
          onValueChange={(account) => account && set({ account })}
          placeholder={t.pickAccount}
        />
      </Field>

      <Field label={text.note}>
        <Textarea rows={2} value={draft.note} onChange={(event) => set({ note: event.target.value })} />
      </Field>

      {children}

      <div className="flex flex-col gap-3">
        {failed && !saving && (
          <p role="alert" className="text-sm text-destructive">
            {t.saveFailed}
          </p>
        )}
        <Button type="submit" block loading={saving}>
          {saving ? t.saving : saveLabel}
        </Button>
      </div>
    </form>
  );
};
