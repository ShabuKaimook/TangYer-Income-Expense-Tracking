import type { UseQueryResult } from "@tanstack/react-query";
import { CircleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { StateMessage } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { text } from "@/lib/text";

const t = text.categoriesPage;

/** One column on phones. On desktop the summary sits beside the list. */
export const TabLayout = ({ summary, children }: { summary: ReactNode; children: ReactNode }) => {
  return (
    <div className="grid items-start gap-4 lg:grid-cols-5 lg:gap-6">
      <div className="min-w-0 lg:col-span-2">{summary}</div>
      <div className="min-w-0 lg:col-span-3">{children}</div>
    </div>
  );
};

const TabSkeleton = () => {
  return (
    <div role="status" aria-label={text.loading}>
      <TabLayout
        summary={
          <Card className="flex h-36 flex-col justify-between p-4 sm:h-38 sm:p-5">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-2.5" />
            <Skeleton className="h-4 w-24" />
          </Card>
        }
      >
        <Skeleton className="mx-1 mb-3 h-4 w-44" />
        <Card className="divide-y">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="flex items-center gap-3 p-3">
              <Skeleton className="size-10 shrink-0" />
              <div className="flex h-11 flex-1 flex-col justify-center gap-3">
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-16" />
                </div>
                <Skeleton className="h-1.5" />
              </div>
            </div>
          ))}
        </Card>
      </TabLayout>
    </div>
  );
};

/** What a tab shows until everything it needs has loaded. */
export const TabFallback = ({ queries }: { queries: UseQueryResult<unknown>[] }) => {
  const failed = queries.filter(({ isError, data }) => isError && data === undefined);
  if (failed.length === 0) return <TabSkeleton />;
  return (
    <Card>
      <StateMessage
        tone="error"
        icon={CircleAlert}
        title={t.loadFailed}
        description={t.loadFailedHint}
        action={
          <Button variant="secondary" onClick={() => failed.forEach(({ refetch }) => void refetch())}>
            {t.retry}
          </Button>
        }
      />
    </Card>
  );
};
