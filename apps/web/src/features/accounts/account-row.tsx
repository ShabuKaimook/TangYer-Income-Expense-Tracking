import { Landmark } from "lucide-react";
import { RowMenu } from "@/components/shared/row-menu";
import { bankLabel } from "@/features/accounts/banks";
import type { Account } from "@/features/accounts/types";

type AccountRowProps = { account: Account; onEdit: () => void; onDelete: () => void };

export const AccountRow = ({ account, onEdit, onDelete }: AccountRowProps) => {
  return (
    <li className="flex min-h-16 items-center gap-3 py-2 pr-2 pl-4">
      <Landmark aria-hidden className="size-5 shrink-0 text-primary" />
      <div className="min-w-0 flex-1">
        <p className="truncate">{account.accountName}</p>
        <p className="text-sm text-muted-foreground">{bankLabel(account.bank)}</p>
        <p className="text-sm break-all text-muted-foreground">{account.accountMasked}</p>
      </div>
      <RowMenu name={account.accountName} onEdit={onEdit} onDelete={onDelete} />
    </li>
  );
};
