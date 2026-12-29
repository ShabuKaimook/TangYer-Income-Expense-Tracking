import { type FormEvent, useId, useState } from "react";
import { OptionSelect } from "@/components/shared/option-select";
import { Sheet } from "@/components/shared/sheet";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { bankOptions } from "@/features/accounts/banks";
import { checkMaskedNumber, cleanMaskedNumber } from "@/features/accounts/masked-number";
import type { Account } from "@/features/accounts/types";
import { SaveError } from "@/features/settings/messages";
import { SaveButton } from "@/features/settings/save-button";
import { text } from "@/lib/text";

type AccountValues = Omit<Account, "id">;

const t = text.settingsPage.accounts;
const blank: AccountValues = { bank: "", accountMasked: "", accountName: "" };

type AccountFormProps = { id: string; initial: AccountValues; failed: boolean; onSubmit: (values: AccountValues) => void };

function AccountForm({ id, initial, failed, onSubmit }: AccountFormProps) {
  const [values, setValues] = useState(initial);
  const [tried, setTried] = useState(false);
  const set = (change: Partial<AccountValues>) => setValues((current) => ({ ...current, ...change }));

  const errors = {
    bank: values.bank ? null : t.bankMissing,
    number: checkMaskedNumber(values.accountMasked),
    name: values.accountName.trim() ? null : t.nameMissing,
  };
  const show = (error: string | null) => (tried && error ? error : undefined);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (errors.bank || errors.number || errors.name) return;
    onSubmit({
      bank: values.bank,
      accountMasked: cleanMaskedNumber(values.accountMasked),
      accountName: values.accountName.trim(),
    });
  };

  return (
    <form id={id} onSubmit={submit} noValidate className="flex flex-col gap-4">
      <Field label={text.bank} error={show(errors.bank)}>
        <OptionSelect
          options={bankOptions(initial.bank)}
          value={values.bank || undefined}
          onValueChange={(bank) => set({ bank })}
          placeholder={t.pickBank}
        />
      </Field>
      <Field label={t.number} hint={t.numberHint} error={show(errors.number)}>
        <Input
          value={values.accountMasked}
          onChange={(event) => set({ accountMasked: event.target.value })}
          placeholder={t.numberPlaceholder}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
        />
      </Field>
      <Field label={t.name} error={show(errors.name)}>
        <Input
          value={values.accountName}
          onChange={(event) => set({ accountName: event.target.value })}
          placeholder={t.namePlaceholder}
          autoComplete="off"
          enterKeyHint="done"
        />
      </Field>
      {failed && <SaveError>{text.settingsPage.saveFailed}</SaveError>}
    </form>
  );
}

type AccountSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Leave out to add a new account. */
  account?: Account;
  saving: boolean;
  failed: boolean;
  onSave: (values: AccountValues) => void;
};

/** The form starts fresh each time the sheet opens. */
export function AccountSheet({ open, onOpenChange, account, saving, failed, onSave }: AccountSheetProps) {
  const formId = useId();
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={account ? t.editTitle : t.add}
      footer={
        <SaveButton type="submit" form={formId} block loading={saving}>
          {t.save}
        </SaveButton>
      }
    >
      <AccountForm id={formId} initial={account ?? blank} failed={failed} onSubmit={onSave} />
    </Sheet>
  );
}
