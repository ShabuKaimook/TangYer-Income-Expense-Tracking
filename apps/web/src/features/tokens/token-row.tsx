import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { lastUseLabel } from "@/features/tokens/last-use";
import type { Token } from "@/features/tokens/types";
import { formatDate } from "@/lib/date";
import { text } from "@/lib/text";

const t = text.settingsPage.tokens;

export const TokenRow = ({ token, now, onRevoke }: { token: Token; now: Date; onRevoke: () => void }) => {
  return (
    <li className="flex min-h-16 items-center gap-3 py-2 pr-2 pl-4">
      <KeyRound aria-hidden className="size-5 shrink-0 text-primary" />
      <div className="min-w-0 flex-1">
        <p className="truncate">{token.name}</p>
        <p className="text-sm text-muted-foreground">{lastUseLabel(token.lastUsedAt, now)}</p>
        <p className="text-sm text-muted-foreground">{t.createdOn(formatDate(token.createdAt))}</p>
      </div>
      <Button
        variant="ghost"
        size="sm"
        onClick={onRevoke}
        aria-label={t.revokeLabel(token.name)}
        className="text-destructive"
      >
        {t.revoke}
      </Button>
    </li>
  );
};
