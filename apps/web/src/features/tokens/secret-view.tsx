import { Check, Copy } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { SaveError } from "@/features/settings/messages";
import { text } from "@/lib/text";

const t = text.settingsPage.tokens;

/** `secret` is null once the sheet starts to close. */
export const SecretView = ({ secret, onDone }: { secret: string | null; onDone: () => void }) => {
  const code = useRef<HTMLElement>(null);
  const [copy, setCopy] = useState<"idle" | "done" | "failed">("idle");

  const copySecret = async () => {
    if (!secret) return;
    try {
      // Missing on pages opened over plain http, such as a phone on the home network.
      await navigator.clipboard.writeText(secret);
      setCopy("done");
    } catch {
      if (code.current) window.getSelection()?.selectAllChildren(code.current);
      setCopy("failed");
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <p role="alert" className="rounded-xl bg-warning-soft px-4 py-3 text-warning">
        {t.secretWarning}
      </p>
      <div className="flex flex-col gap-1.5">
        <p className="text-sm font-medium">{t.secret}</p>
        {/* Vaul must not treat selecting the text as dragging the drawer. */}
        <code
          ref={code}
          data-vaul-no-drag
          className="block min-h-12 rounded-xl bg-secondary px-4 py-3 font-mono text-base break-all select-all"
        >
          {secret}
        </code>
      </div>
      {copy === "failed" && <SaveError>{t.copyFailed}</SaveError>}
      <div className="flex gap-3">
        <Button variant="outline" onClick={onDone} className="flex-1">
          {t.done}
        </Button>
        {/* The button that had focus is gone, so this one takes it. */}
        <Button autoFocus onClick={copySecret} className="flex-1">
          {copy === "done" ? <Check /> : <Copy />}
          <span aria-live="polite">{copy === "done" ? t.copied : t.copy}</span>
        </Button>
      </div>
    </div>
  );
};
