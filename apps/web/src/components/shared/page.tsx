import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";
import { text } from "@/lib/text";
import { cn } from "@/lib/utils";

const bands = { xs: "h-28", sm: "h-36", md: "h-56", lg: "h-72" } as const;

type PageProps = {
  /** How far the mint band reaches. It should end behind the first card. */
  band?: keyof typeof bands;
  children: ReactNode;
};

/** One column on phones, up to 1120px wide on desktop. */
export const Page = ({ band = "md", children }: PageProps) => {
  return (
    <div className="relative isolate min-h-dvh overflow-x-clip">
      <div className={cn("absolute inset-x-0 top-0 -z-10 bg-header", bands[band])} />
      <div className="pt-safe">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 pt-4 pb-32 lg:px-8 lg:pt-8 lg:pb-10">
          {children}
        </div>
      </div>
    </div>
  );
};

type PageHeaderProps = {
  title: string;
  onBack?: () => void;
  action?: ReactNode;
};

export const PageHeader = ({ title, onBack, action }: PageHeaderProps) => {
  return (
    <header className="flex min-h-11 items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-1">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label={text.back}
            className="-ml-3 flex size-11 shrink-0 items-center justify-center rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ChevronLeft className="size-6" />
          </button>
        )}
        <h1 className="truncate text-2xl font-semibold">{title}</h1>
      </div>
      {action}
    </header>
  );
};

/** Small heading above a card or a list. */
export const SectionLabel = ({ children, end }: { children: ReactNode; end?: ReactNode }) => {
  return (
    <div className="flex items-baseline justify-between gap-3 px-1 pb-2 text-sm font-medium text-muted-foreground">
      <h2>{children}</h2>
      {end}
    </div>
  );
};
