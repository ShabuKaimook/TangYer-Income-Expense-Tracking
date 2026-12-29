import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { text } from "@/lib/text";

/** A short error with a retry button, for when older data is still on screen. */
export const RetryRow = ({ message, loading, onRetry }: { message: string; loading: boolean; onRetry: () => void }) => {
  return (
    <div role="alert" className="flex min-h-11 items-center justify-between gap-3 pl-1">
      <p className="text-sm text-destructive">{message}</p>
      <Button variant="outline" size="sm" loading={loading} onClick={onRetry}>
        {text.transactionsPage.retry}
      </Button>
    </div>
  );
};

type ListEndProps = {
  total: number;
  hasMore: boolean;
  /** False while anything loads or after a failure, so it never asks twice or retries by itself. */
  canLoad: boolean;
  failed: boolean;
  loading: boolean;
  onLoadMore: () => void;
};

/** Loads the next page a little before the person reaches the end. */
export const ListEnd = ({ total, hasMore, canLoad, failed, loading, onLoadMore }: ListEndProps) => {
  const end = useRef<HTMLDivElement>(null);
  const load = useRef(onLoadMore);
  useEffect(() => {
    load.current = onLoadMore;
  });
  // A new observer after each page reports again, even when the end is still in view.
  useEffect(() => {
    if (!canLoad || !end.current) return;
    const observer = new IntersectionObserver(([entry]) => entry?.isIntersecting && load.current(), {
      rootMargin: "0px 0px 600px",
    });
    observer.observe(end.current);
    return () => observer.disconnect();
  }, [canLoad]);

  if (failed) return <RetryRow message={text.transactionsPage.loadMoreError} loading={loading} onRetry={onLoadMore} />;
  return (
    <div ref={end} className="flex min-h-11 items-center justify-center gap-2 text-sm text-muted-foreground">
      {hasMore ? (
        loading && (
          <span role="status" className="flex items-center gap-2">
            <Spinner />
            {text.transactionsPage.loadingMore}
          </span>
        )
      ) : (
        <p>{text.transactionsPage.allShown(total)}</p>
      )}
    </div>
  );
};
