import { Link } from "@tanstack/react-router";
import { CircleAlert, ReceiptText, SearchX } from "lucide-react";
import { ListSkeleton, StateMessage } from "@/components/shared/states";
import { TransactionList } from "@/components/shared/transaction-list";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ListEnd, RetryRow } from "@/features/transactions/list-end";
import { useTransactions } from "@/features/transactions/queries";
import { useStillAppend } from "@/features/transactions/use-still-append";
import type { TransactionFilters } from "@/features/transactions/types";
import { text } from "@/lib/text";
import type { Transaction } from "@/lib/transactions";

type TransactionFeedProps = {
  filters: TransactionFilters;
  now: Date;
  /** The filters hide something, so an empty list does not mean an empty month. */
  narrowed: boolean;
  onClearFilters: () => void;
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
  onViewSlip: (transaction: Transaction) => void;
};

/** Give it a new `key` for other filters, so the next list does not animate from the last one. */
export const TransactionFeed = ({ filters, now, narrowed, onClearFilters, ...actions }: TransactionFeedProps) => {
  const { data, isError, isFetching, isRefetchError, refetch, ...more } = useTransactions(filters);

  useStillAppend(data?.pages.length ?? 0);

  if (!data) {
    if (!isError) {
      return (
        <div>
          <Skeleton className="mx-1 mb-2 h-5 w-24" />
          <ListSkeleton rows={6} />
        </div>
      );
    }
    return (
      <Card>
        <StateMessage
          tone="error"
          icon={CircleAlert}
          title={text.transactionsPage.listError}
          description={text.transactionsPage.errorHint}
          action={
            <Button variant="outline" loading={isFetching} onClick={() => refetch()}>
              {text.transactionsPage.retry}
            </Button>
          }
        />
      </Card>
    );
  }

  const transactions = data.pages.flatMap((page) => page.items);
  const dayNets = Object.assign({}, ...data.pages.map((page) => page.dayNets)) as Record<string, number>;
  const refreshFailed = isRefetchError && (
    <div className="pb-4">
      <RetryRow message={text.transactionsPage.refreshError} loading={isFetching} onRetry={() => refetch()} />
    </div>
  );

  if (transactions.length === 0) {
    return (
      <>
        {refreshFailed}
        {narrowed ? (
          <StateMessage
            icon={SearchX}
            title={text.transactionsPage.noMatch}
            description={text.transactionsPage.noMatchHint}
            action={
              <Button variant="outline" onClick={onClearFilters}>
                {text.transactionsPage.clearFilters}
              </Button>
            }
          />
        ) : (
          <StateMessage
            icon={ReceiptText}
            title={text.transactionsPage.emptyMonth}
            description={text.transactionsPage.emptyMonthHint}
            action={
              <Button asChild variant="outline">
                <Link to="/transactions/new">{text.transactionsPage.addManually}</Link>
              </Button>
            }
          />
        )}
      </>
    );
  }

  return (
    <>
      {refreshFailed}
      <TransactionList transactions={transactions} dayNets={dayNets} now={now} {...actions} />
      <ListEnd
        total={data.pages.at(-1)?.total ?? transactions.length}
        hasMore={more.hasNextPage}
        canLoad={more.hasNextPage && !isFetching && !isError}
        failed={more.isFetchNextPageError}
        loading={more.isFetchingNextPage}
        onLoadMore={() => more.fetchNextPage()}
      />
    </>
  );
};
