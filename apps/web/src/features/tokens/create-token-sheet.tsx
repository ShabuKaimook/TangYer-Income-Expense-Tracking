import { type FormEvent, useState } from "react";
import { Sheet } from "@/components/shared/sheet";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SaveError } from "@/features/settings/messages";
import { SaveButton } from "@/features/settings/save-button";
import { useForget } from "@/features/settings/use-forget";
import { useCreateToken } from "@/features/tokens/queries";
import { SecretView } from "@/features/tokens/secret-view";
import type { TokenScope } from "@/features/tokens/types";
import { text } from "@/lib/text";

const t = text.settingsPage.tokens;

type NameFormProps = { pending: boolean; failed: boolean; onSubmit: (name: string) => void };

function NameForm({ pending, failed, onSubmit }: NameFormProps) {
  const [name, setName] = useState("");
  const [tried, setTried] = useState(false);
  const clean = name.trim();
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (clean) onSubmit(clean);
  };
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <Field label={t.name} hint={t.nameHint} error={tried && !clean ? t.nameMissing : undefined}>
        <Input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={t.namePlaceholder}
          autoComplete="off"
          enterKeyHint="done"
        />
      </Field>
      {failed && <SaveError>{t.createFailed}</SaveError>}
      <SaveButton type="submit" block loading={pending}>
        {t.createAction}
      </SaveButton>
    </form>
  );
}

type CreateTokenSheetProps = { open: boolean; onOpenChange: (open: boolean) => void; scope: TokenScope };

/** Asks for a name, then shows the secret once. The secret lives only here and is cleared when the sheet closes. */
export function CreateTokenSheet({ open, onOpenChange, scope }: CreateTokenSheetProps) {
  const create = useCreateToken();
  const forget = useForget();
  const [step, setStep] = useState<"name" | "secret">("name");
  const [secret, setSecret] = useState<string | null>(null);
  const [wasOpen, setWasOpen] = useState(open);

  if (open !== wasOpen) {
    setWasOpen(open);
    setSecret(null);
    if (open) setStep("name");
  }

  const submit = (name: string) =>
    create.mutate(
      { name, scope },
      {
        onSuccess: (created) => {
          setSecret(created.secret);
          setStep("secret");
          create.reset();
          forget(({ data }) => data === created);
        },
      },
    );

  const change = (next: boolean) => {
    // Closing now would create a token whose secret nobody saw.
    if (create.isPending) return;
    create.reset();
    onOpenChange(next);
  };

  return (
    <Sheet open={open} onOpenChange={change} title={step === "name" ? t.create : t.secretTitle}>
      {step === "name" ? (
        <NameForm pending={create.isPending} failed={create.isError} onSubmit={submit} />
      ) : (
        <SecretView secret={secret} onDone={() => change(false)} />
      )}
    </Sheet>
  );
}
