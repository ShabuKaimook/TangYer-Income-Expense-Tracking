import { CircleCheck, TriangleAlert } from "lucide-react";
import { StateMessage } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { text } from "@/lib/text";

const t = text.settingsPage;

export const LoadError = ({ onRetry, retrying }: { onRetry: () => void; retrying: boolean }) => {
  return (
    <Card>
      <StateMessage
        tone="error"
        icon={TriangleAlert}
        title={t.loadFailed}
        description={t.tryAgainHint}
        action={
          <Button variant="outline" onClick={onRetry} loading={retrying}>
            {t.retry}
          </Button>
        }
      />
    </Card>
  );
};

/** Why the last save did not work, next to its button. */
export const SaveError = ({ children }: { children: string }) => {
  return (
    <p role="alert" className="rounded-xl bg-destructive-soft px-4 py-3 text-sm text-destructive">
      {children}
    </p>
  );
};

export const SaveSuccess = ({ children }: { children: string }) => {
  return (
    <p role="status" className="flex items-center gap-2 text-sm text-primary">
      <CircleCheck aria-hidden className="size-4 shrink-0" />
      {children}
    </p>
  );
};
