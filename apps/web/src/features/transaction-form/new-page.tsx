import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { emptyDraft } from "@/features/transaction-form/draft";
import { FormPage, FormSkeleton, LoadFailed } from "@/features/transaction-form/form-page";
import { TransactionForm } from "@/features/transaction-form/transaction-form";
import { useFormOptions } from "@/features/transaction-form/use-form-options";
import { useCreateTransaction } from "@/features/transactions/queries";
import { text } from "@/lib/text";

export function NewTransactionPage() {
  const options = useFormOptions();
  const create = useCreateTransaction();
  const navigate = useNavigate();
  const [initial] = useState(() => emptyDraft(new Date()));

  return (
    <FormPage title={text.add}>
      {options.data ? (
        <TransactionForm
          {...options.data}
          initial={initial}
          saving={create.isPending}
          failed={create.isError}
          // Replaces the form, so going back does not open an empty one.
          onSave={(input) => create.mutate(input, { onSuccess: () => navigate({ to: "/", replace: true }) })}
        />
      ) : options.isError ? (
        <LoadFailed onRetry={options.refetch} retrying={options.isFetching} />
      ) : (
        <FormSkeleton />
      )}
    </FormPage>
  );
}
