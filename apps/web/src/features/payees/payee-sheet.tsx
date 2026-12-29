import { type FormEvent, useId, useState } from "react";
import { OptionSelect } from "@/components/shared/option-select";
import { Sheet } from "@/components/shared/sheet";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { checkMaskedNumber, cleanMaskedNumber } from "@/features/accounts/masked-number";
import { normalizeName } from "@/features/payees/match";
import type { Payee, PayeeInput } from "@/features/payees/types";
import { SaveError } from "@/features/settings/messages";
import type { Category, CategoryKind } from "@/lib/categories";
import { text } from "@/lib/text";

const t = text.settingsPage.payees;

type PayeeFormProps = {
  id: string;
  /** Leave out to add a new one. */
  payee?: Payee;
  existing: readonly Payee[];
  categories: readonly Category[];
  failed: boolean;
  onSubmit: (values: PayeeInput) => void;
};

const PayeeForm = ({ id, payee, existing, categories, failed, onSubmit }: PayeeFormProps) => {
  const [name, setName] = useState(payee?.name ?? "");
  const [number, setNumber] = useState(payee?.accountMasked ?? "");
  const [kind, setKind] = useState<CategoryKind>(payee?.category.kind ?? "expense");
  const [categoryId, setCategoryId] = useState(payee?.category.id ?? "");
  const [tried, setTried] = useState(false);

  const checkName = () => {
    const clean = normalizeName(name);
    if (clean.length < 2) return t.nameMissing;
    const taken = existing.some(
      (item) => item.id !== payee?.id && item.category.kind === kind && normalizeName(item.name) === clean,
    );
    return taken ? t.nameTaken : null;
  };
  const errors = {
    name: checkName(),
    category: categoryId ? null : t.categoryMissing,
    number: number.trim() ? checkMaskedNumber(number) : null,
  };
  const show = (error: string | null) => (tried && error ? error : undefined);

  const changeKind = (next: string) => {
    setKind(next as CategoryKind);
    setCategoryId("");
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (errors.name || errors.category || errors.number) return;
    onSubmit({ name: name.trim(), categoryId, accountMasked: number.trim() ? cleanMaskedNumber(number) : null });
  };

  return (
    <form id={id} onSubmit={submit} noValidate className="flex flex-col gap-4">
      <Field label={t.name} hint={t.nameHint} error={show(errors.name)}>
        <Input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={t.namePlaceholder}
          maxLength={100}
          autoComplete="off"
        />
      </Field>
      <Tabs value={kind} onValueChange={changeKind}>
        <TabsList aria-label={text.categoryForm.kind} className="bg-secondary shadow-none">
          <TabsTrigger value="expense">{text.expense}</TabsTrigger>
          <TabsTrigger value="income">{text.income}</TabsTrigger>
        </TabsList>
      </Tabs>
      <Field label={text.transactionForm.category} error={show(errors.category)}>
        <OptionSelect
          options={categories.filter((item) => item.kind === kind).map((item) => ({ value: item.id, label: item.name }))}
          value={categoryId || undefined}
          onValueChange={(next) => next && setCategoryId(next)}
          placeholder={text.transactionForm.pickCategory}
        />
      </Field>
      <Field label={t.number} hint={t.numberHint} error={show(errors.number)}>
        <Input
          value={number}
          onChange={(event) => setNumber(event.target.value)}
          placeholder={text.settingsPage.accounts.numberPlaceholder}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
        />
      </Field>
      {failed && <SaveError>{text.settingsPage.saveFailed}</SaveError>}
    </form>
  );
};

type PayeeSheetProps = Omit<PayeeFormProps, "id" | "onSubmit"> & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  saving: boolean;
  onSave: (values: PayeeInput) => void;
};

/** The form starts fresh each time the sheet opens. */
export const PayeeSheet = ({ open, onOpenChange, saving, onSave, ...form }: PayeeSheetProps) => {
  const formId = useId();
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={form.payee ? t.editTitle : t.addTitle}
      footer={
        <Button type="submit" form={formId} block loading={saving}>
          {text.transactionForm.save}
        </Button>
      }
    >
      <PayeeForm id={formId} {...form} onSubmit={onSave} />
    </Sheet>
  );
};
