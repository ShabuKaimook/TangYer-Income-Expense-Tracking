import { Plus, Store } from "lucide-react";
import { useRef, useState } from "react";
import { StateMessage } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useCategories } from "@/features/categories/queries";
import { PayeeRow } from "@/features/payees/payee-row";
import { PayeeSheet } from "@/features/payees/payee-sheet";
import { useDeletePayee, usePayees, useSavePayee } from "@/features/payees/queries";
import type { Payee } from "@/features/payees/types";
import { ConfirmSheet } from "@/features/settings/confirm-sheet";
import { LoadError } from "@/features/settings/messages";
import { RowSkeleton } from "@/features/settings/row-skeleton";
import { SettingsSubPage } from "@/features/settings/sub-page";
import { text } from "@/lib/text";

const t = text.settingsPage.payees;

export const PayeesPage = () => {
  const payees = usePayees();
  const categories = useCategories();
  const save = useSavePayee();
  const remove = useDeletePayee();
  const addButton = useRef<HTMLButtonElement>(null);
  const [sheet, setSheet] = useState<"form" | "delete" | null>(null);
  // Stays set while a sheet slides away, so its text does not change on the way out.
  const [target, setTarget] = useState<Payee>();

  const failed = [payees, categories].filter(({ data, isError }) => isError && !data);
  const showForm = (payee?: Payee) => {
    save.reset();
    setTarget(payee);
    setSheet("form");
  };
  const askDelete = (payee: Payee) => {
    remove.reset();
    setTarget(payee);
    setSheet("delete");
  };
  const close = () => setSheet(null);

  const content = () => {
    if (failed.length > 0)
      return (
        <LoadError
          onRetry={() => failed.forEach(({ refetch }) => void refetch())}
          retrying={failed.some(({ isFetching }) => isFetching)}
        />
      );
    if (!payees.data) return <RowSkeleton lines={3} />;
    if (payees.data.length === 0)
      return (
        <Card>
          <StateMessage icon={Store} title={t.emptyTitle} description={t.emptyDescription} />
        </Card>
      );
    return (
      <Card>
        <ul className="divide-y">
          {payees.data.map((payee) => (
            <PayeeRow
              key={payee.id}
              payee={payee}
              onEdit={() => showForm(payee)}
              onDelete={() => askDelete(payee)}
            />
          ))}
        </ul>
      </Card>
    );
  };

  return (
    <SettingsSubPage
      title={t.title}
      action={
        <Button ref={addButton} size="sm" disabled={!payees.data || !categories.data} onClick={() => showForm()}>
          <Plus />
          {t.add}
        </Button>
      }
    >
      <p className="px-1 text-muted-foreground">{t.intro}</p>
      {content()}

      <PayeeSheet
        open={sheet === "form"}
        onOpenChange={close}
        payee={target}
        existing={payees.data ?? []}
        categories={categories.data ?? []}
        saving={save.isPending}
        failed={save.isError}
        onSave={(values) => save.mutate({ id: target?.id, values }, { onSuccess: close })}
      />
      <ConfirmSheet
        open={sheet === "delete"}
        onOpenChange={close}
        title={t.deleteTitle}
        description={t.deleteDescription(target?.name ?? "")}
        action={t.deleteAction}
        pending={remove.isPending}
        error={remove.isError ? t.deleteFailed : undefined}
        focusAfter={addButton}
        onConfirm={() => target && remove.mutate(target.id, { onSuccess: close })}
      />
    </SettingsSubPage>
  );
};
