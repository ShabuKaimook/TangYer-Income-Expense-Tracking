import { CategoryIcon } from "@/components/shared/category-icon";
import { RowMenu } from "@/components/shared/row-menu";
import type { Payee } from "@/features/payees/types";
import { text } from "@/lib/text";

type PayeeRowProps = { payee: Payee; onEdit: () => void; onDelete: () => void };

export const PayeeRow = ({ payee, onEdit, onDelete }: PayeeRowProps) => {
  const { name, accountMasked, category } = payee;
  return (
    <li className="flex min-h-16 items-center gap-3 py-2 pr-2 pl-3">
      <CategoryIcon look={category} />
      <div className="min-w-0 flex-1">
        <p className="truncate">{name}</p>
        <p className="truncate text-sm text-muted-foreground">
          {text.settingsPage.payees.sortedAs(text[category.kind], category.name)}
        </p>
        {accountMasked && <p className="text-sm break-all text-muted-foreground">{accountMasked}</p>}
      </div>
      <RowMenu name={name} onEdit={onEdit} onDelete={onDelete} />
    </li>
  );
};
