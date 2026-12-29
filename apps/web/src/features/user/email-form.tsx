import { type FormEvent, useState } from "react";
import { Card, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SaveError, SaveSuccess } from "@/features/settings/messages";
import { SaveButton } from "@/features/settings/save-button";
import { checkEmail } from "@/features/user/check";
import { useUpdateEmail } from "@/features/user/queries";
import { text } from "@/lib/text";

const t = text.settingsPage.user;

export function EmailForm({ current }: { current: string }) {
  const update = useUpdateEmail();
  const [email, setEmail] = useState(current);
  const [error, setError] = useState<string | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const problem = checkEmail(email, current);
    setError(problem);
    update.reset();
    if (!problem) update.mutate(email.trim());
  };

  return (
    <Card className="p-4">
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <CardTitle>{t.emailTitle}</CardTitle>
        <Field label={t.email} error={error ?? undefined}>
          <Input
            type="email"
            name="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="done"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setError(null);
              if (!update.isPending) update.reset();
            }}
          />
        </Field>
        {update.isError && <SaveError>{t.emailFailed}</SaveError>}
        {update.isSuccess && <SaveSuccess>{t.emailSaved}</SaveSuccess>}
        <SaveButton type="submit" variant="outline" block loading={update.isPending}>
          {t.emailSave}
        </SaveButton>
      </form>
    </Card>
  );
}
