import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { text } from "@/lib/text";
import { cn } from "@/lib/utils";

/** Same shape as SettingsRow, or taller rows with a third line. */
export const RowSkeleton = ({ rows = 2, lines = 2 }: { rows?: number; lines?: 2 | 3 }) => {
  return (
    <Card role="status" aria-label={text.loading} className="divide-y">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className={cn("flex items-center gap-3 px-4 py-2", lines === 3 ? "min-h-20" : "min-h-16")}>
          <Skeleton className="size-5 rounded-lg" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-44" />
            {lines === 3 && <Skeleton className="h-3 w-28" />}
          </div>
        </div>
      ))}
    </Card>
  );
};
