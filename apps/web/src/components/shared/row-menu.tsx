import { Ellipsis, Pencil, Trash2 } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { text } from "@/lib/text";

type RowMenuProps = {
  /** What the row is about, for screen readers. */
  name: string;
  onEdit: () => void;
  onDelete: () => void;
};

/** The `…` button of a row, with edit and delete. */
export const RowMenu = ({ name, onEdit, onDelete }: RowMenuProps) => {
  // Runs after the menu gives focus back to its button, so a sheet opened by the action can return focus there too.
  const afterMenu = useRef<(() => void) | null>(null);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={text.optionsFor(name)} className="text-muted-foreground">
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
  );
};
