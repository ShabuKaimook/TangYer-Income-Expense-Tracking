import { Info } from "lucide-react";
import { SectionLabel } from "@/components/shared/page";
import { Card } from "@/components/ui/card";
import { text } from "@/lib/text";

export const SetupSteps = ({ steps, notReady }: { steps: readonly string[]; notReady: string }) => {
  return (
    <section>
      <SectionLabel>{text.settingsPage.tokens.steps}</SectionLabel>
      <Card className="flex flex-col gap-4 p-4">
        <p className="flex gap-3 rounded-xl bg-secondary px-4 py-3">
          <Info aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
          {notReady}
        </p>
        <ol className="flex flex-col gap-3">
          {steps.map((step, index) => (
            <li key={step} className="flex gap-3">
              <span
                aria-hidden
                className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-medium"
              >
                {index + 1}
              </span>
              <span className="min-w-0 flex-1">{step}</span>
            </li>
          ))}
        </ol>
      </Card>
    </section>
  );
};
