import { Ellipsis, Landmark, Pencil, Trash2 } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { bankLabel } from "@/features/accounts/banks";
import type { Account } from "@/features/accounts/types";
import { text } from "@/lib/text";

type AccountRowProps = { account: Account; onEdit: () => void; onDelete: () => void };

export const AccountRow = ({ account, onEdit, onDelete }: AccountRowProps) => {
  // The sheet opens after the menu has given focus back, so closing the sheet returns here.
  const afterMenu = useRef<(() => void) | null>(null);
  return (
    <li className="flex min-h-16 items-center gap-3 py-2 pr-2 pl-4">
      <Landmark aria-hidden className="size-5 shrink-0 text-primary" />
      <div className="min-w-0 flex-1">
        <p className="truncate">{account.accountName}</p>
        <p className="text-sm text-muted-foreground">{bankLabel(account.bank)}</p>
        <p className="text-sm break-all text-muted-foreground">{account.accountMasked}</p>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label={text.optionsFor(account.accountName)}
            className="text-muted-foreground"
          >
            <Ellipsis />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          onCloseAutoFocus={() => {
            const action = afterMenu.current;
            afterMenu.current = null;
            if (action) queueMicrotask(action);
          }}
        >
          <DropdownMenuItem onSelect={() => (afterMenu.current = onEdit)}>
            <Pencil />
            {text.edit}
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onSelect={() => (afterMenu.current = onDelete)}>
            <Trash2 />
            {text.delete}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </li>
  );
};
