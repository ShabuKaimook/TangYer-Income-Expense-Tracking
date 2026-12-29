import type { Token, TokenScope } from "@/features/tokens/types";
import { dayKey, formatDate, toTimeInput } from "@/lib/date";
import { text } from "@/lib/text";

const t = text.settingsPage.tokens;
const DAY_MS = 24 * 60 * 60 * 1000;

/** The time matters for today and yesterday. After that the date is enough. */
export const lastUseLabel = (iso: string | null, now: Date) => {
  if (!iso) return t.neverUsed;
  const day = dayKey(new Date(iso));
  if (day === dayKey(now)) return t.lastUsed(`${text.today} ${toTimeInput(iso)}`);
  if (day === dayKey(new Date(now.getTime() - DAY_MS))) return t.lastUsed(`${text.yesterday} ${toTimeInput(iso)}`);
  return t.lastUsedOn(formatDate(iso));
};

/** One line about all tokens of a scope: the most recent use, or that there is none. */
export const connectionDetail = (tokens: readonly Token[], scope: TokenScope, now: Date) => {
  const own = tokens.filter((token) => token.scope === scope);
  const uses = own.flatMap(({ lastUsedAt }) => (lastUsedAt ? [lastUsedAt] : []));
  const latest = uses.sort((a, b) => Date.parse(b) - Date.parse(a))[0];
  return latest ? lastUseLabel(latest, now) : t.notConnected;
};
