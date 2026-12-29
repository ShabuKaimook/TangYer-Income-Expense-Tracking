import { type FormEvent, useState } from "react";
import { Card, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SaveError, SaveSuccess } from "@/features/settings/messages";
import { SaveButton } from "@/features/settings/save-button";
import { useForget } from "@/features/settings/use-forget";
import { checkPasswords, PASSWORD_MIN, type PasswordDraft } from "@/features/user/check";
import { useUpdatePassword } from "@/features/user/queries";
import { text } from "@/lib/text";

const t = text.settingsPage.user;
const blank: PasswordDraft = { current: "", next: "", confirm: "" };

export function PasswordForm({ email }: { email: string }) {
  const update = useUpdatePassword();
  const forget = useForget();
  const [draft, setDraft] = useState(blank);
  const [tried, setTried] = useState(false);
  const [result, setResult] = useState<"saved" | "failed" | null>(null);

  const errors = checkPasswords(draft);
  const show = (error: string | null) => (tried && error ? error : undefined);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    setResult(null);
    if (errors.current || errors.next || errors.confirm) return;
    const values = { current: draft.current, next: draft.next };
    update.mutate(values, {
      onSuccess: () => {
        setDraft(blank);
        setTried(false);
        setResult("saved");
      },
      onError: () => setResult("failed"),
      onSettled: () => {
        update.reset();
        forget(({ variables }) => variables === values);
      },
    });
  };

  const input = (key: keyof PasswordDraft, autoComplete: "current-password" | "new-password") => (
    <Input
      type="password"
      name={key}
      autoComplete={autoComplete}
      value={draft[key]}
      onChange={(event) => {
        const { value } = event.target;
        setDraft((now) => ({ ...now, [key]: value }));
        setResult(null);
      }}
    />
  );

  return (
    <Card className="p-4">
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <CardTitle>{t.passwordTitle}</CardTitle>
        {/* Tells password managers which account the new password belongs to. */}
        <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
        <Field label={t.current} error={show(errors.current)}>
          {input("current", "current-password")}
        </Field>
        <Field label={t.next} hint={t.passwordHint(PASSWORD_MIN)} error={show(errors.next)}>
          {input("next", "new-password")}
        </Field>
        <Field label={t.confirm} error={show(errors.confirm)}>
          {input("confirm", "new-password")}
        </Field>
        {result === "failed" && <SaveError>{t.passwordFailed}</SaveError>}
        {result === "saved" && <SaveSuccess>{t.passwordSaved}</SaveSuccess>}
        <SaveButton type="submit" variant="outline" block loading={update.isPending}>
          {t.passwordSave}
        </SaveButton>
      </form>
    </Card>
  );
}
