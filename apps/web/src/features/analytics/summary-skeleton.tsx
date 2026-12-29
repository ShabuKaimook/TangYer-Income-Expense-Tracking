import { ListSkeleton } from "@/components/shared/states";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/** Same blocks as the loaded page. The list announces the loading. */
export function SummarySkeleton({ showChart }: { showChart: boolean }) {
  return (
    <>
      <div className="flex flex-col gap-4">
        <Card className="flex h-44 flex-col p-4 sm:h-46 sm:p-5">
          <Skeleton className="mt-1 h-4 w-44" />
          <Skeleton className="mt-3 h-8 w-36" />
          <Skeleton className="mt-3 h-4 w-52" />
          <Skeleton className="mt-auto h-4" />
          <Skeleton className="mt-3 h-4" />
        </Card>
        {showChart && (
          <Card className="flex flex-col gap-3 p-4">
            <Skeleton className="h-7 w-24" />
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-44" />
            <Skeleton className="mt-3 h-5" />
          </Card>
        )}
      </div>
      <div className="flex flex-col gap-4">
        <Card className="p-1">
          <Skeleton className="h-11" />
        </Card>
        <div>
          <Skeleton className="mx-1 mb-2 h-5 w-48" />
          <ListSkeleton rows={6} />
        </div>
      </div>
    </>
  );
}
