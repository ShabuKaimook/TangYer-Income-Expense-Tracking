import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { text } from "@/lib/text";
import { cn } from "@/lib/utils";

type MessageProps = {
  icon: LucideIcon;
  title: string;
  /** Say what to do next. */
  description: string;
  action?: ReactNode;
  tone?: "neutral" | "error";
};

/** For empty and error states. */
export const StateMessage = ({ icon: Icon, title, description, action, tone = "neutral" }: MessageProps) => {
  const error = tone === "error";
  return (
    <div role={error ? "alert" : undefined} className="flex flex-col items-center gap-1 px-6 py-10 text-center">
      <span
        className={cn(
          "mb-3 flex size-14 items-center justify-center rounded-2xl",
          error ? "bg-destructive-soft text-destructive" : "bg-secondary text-primary",
        )}
      >
        <Icon className="size-7" aria-hidden />
      </span>
      <p className="text-lg font-semibold">{title}</p>
      <p className="max-w-xs text-muted-foreground">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};

/** Same shape as a list of rows, so nothing jumps when the data arrives. */
export const ListSkeleton = ({ rows = 3 }: { rows?: number }) => {
  return (
    <Card role="status" aria-label={text.loading} className="divide-y">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex min-h-16 items-center gap-3 px-3">
          <Skeleton className="size-10" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-20" />
          </div>
          <Skeleton className="h-4 w-16" />
        </div>
      ))}
    </Card>
  );
};
