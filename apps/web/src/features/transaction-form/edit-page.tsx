import { Link } from "@tanstack/react-router";
import { SearchX } from "lucide-react";
import { useState } from "react";
import { StateMessage } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { deletedBank, draftFromTransaction } from "@/features/transaction-form/draft";
import { FormPage, FormSkeleton, LoadFailed, useGoBack } from "@/features/transaction-form/form-page";
import { TransactionForm } from "@/features/transaction-form/transaction-form";
import { useFormOptions } from "@/features/transaction-form/use-form-options";
import { useTransaction, useUpdateTransaction } from "@/features/transactions/queries";
import { text } from "@/lib/text";
import type { Transaction } from "@/lib/transactions";

const t = text.transactionForm;

const isNotFound = (error: unknown) => error instanceof Error && "code" in error && error.code === "not_found";

/** Give it `key={id}`, so another transaction starts over. */
export const EditTransactionPage = ({ id }: { id: string }) => {
  const transaction = useTransaction(id);
  const options = useFormOptions();
  const update = useUpdateTransaction(id);
  const goBack = useGoBack();

  // The form keeps the first fresh copy. Cached data may be old, and later refreshes must not replace typing.
  const [loaded, setLoaded] = useState<Transaction | null>(null);
  if (!loaded && transaction.isSuccess && transaction.isFetchedAfterMount) setLoaded(transaction.data);

  const body = () => {
    if (loaded && options.data) {
      return (
        <TransactionForm
          {...options.data}
          initial={draftFromTransaction(loaded, options.data.accounts)}
          slipImageUrl={loaded.slipImageUrl}
          deletedBank={deletedBank(loaded, options.data.accounts)}
          saving={update.isPending}
          failed={update.isError}
          onSave={(input) => update.mutate(input, { onSuccess: goBack })}
        />
      );
    }
    if (isNotFound(transaction.error)) {
      return (
        <Card>
          <StateMessage
            icon={SearchX}
            title={t.notFound}
            description={t.notFoundHelp}
            action={
              <Button asChild>
                <Link to="/">{t.toTransactions}</Link>
              </Button>
            }
          />
        </Card>
      );
    }
    if ((!loaded && transaction.isError) || options.isError) {
      const retry = () => Promise.all([transaction.isError && transaction.refetch(), options.refetch()]);
      return <LoadFailed onRetry={retry} retrying={transaction.isFetching || options.isFetching} />;
    }
    return <FormSkeleton slip />;
  };

  return <FormPage title={t.editTitle}>{body()}</FormPage>;
};
