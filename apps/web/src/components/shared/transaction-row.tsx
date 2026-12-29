import { ChevronDown, Ellipsis, Pencil, ReceiptText, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useId, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CategoryIcon } from "@/components/shared/category";
import { SectionLabel } from "@/components/shared/page";
import { categories } from "@/lib/categories";
import { formatDate, formatDateTime, formatDayLabel } from "@/lib/date";
import { formatBaht } from "@/lib/money";
import { text } from "@/lib/text";
import { signedAmount, type Transaction, type TransactionDay } from "@/lib/transactions";
import { cn } from "@/lib/utils";

const amountColor = { income: "text-primary", expense: "text-foreground", transfer: "text-muted-foreground" } as const;

/** Color is never the only sign: income has +, expense has -, transfer has neither. */
export function TransactionAmount({ transaction }: { transaction: Pick<Transaction, "type" | "amountSatang"> }) {
  const { type, amountSatang } = transaction;
  return (
    <b className={cn("shrink-0 font-semibold", amountColor[type])}>
      {type === "transfer" ? formatBaht(amountSatang) : formatBaht(signedAmount(transaction), "always")}
    </b>
  );
}

function SlipThumbnail({ url, onClick }: { url: string | null; onClick: () => void }) {
  if (!url) {
    return (
      <div className="flex h-32 w-22 shrink-0 flex-col items-center justify-center gap-2 rounded-lg bg-muted text-xs text-muted-foreground">
        <ReceiptText className="size-5" aria-hidden />
        {text.noSlip}
      </div>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={text.viewSlip}
      className="h-32 w-22 shrink-0 overflow-hidden rounded-lg border border-input bg-card outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <img src={url} alt="" loading="lazy" className="size-full object-cover object-top" />
    </button>
  );
}

function TransactionDetails({ transaction, onViewSlip }: { transaction: Transaction; onViewSlip: () => void }) {
  const rows = [
    [text.date, formatDateTime(transaction.slipDate)],
    [text.name, transaction.name],
    [text.bank, transaction.bank ?? text.cash],
    [text.note, transaction.note ?? "-"],
    [text.loggedOn, formatDate(transaction.createdAt)],
  ] as const;
  return (
    <div className="mx-3 mb-3 flex gap-4 rounded-xl bg-background p-3">
      <SlipThumbnail url={transaction.slipImageUrl} onClick={onViewSlip} />
      <dl className="grid min-w-0 flex-1 grid-cols-[auto_1fr] content-start gap-x-3 gap-y-1 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="min-w-0 wrap-break-word">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export type TransactionActions = {
  onToggle: (id: string) => void;
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
  onViewSlip: (transaction: Transaction) => void;
};

type TransactionRowProps = TransactionActions & { transaction: Transaction; open: boolean };

export function TransactionRow({ transaction, open, onToggle, onEdit, onDelete, onViewSlip }: TransactionRowProps) {
  const detailsId = useId();
  const { label } = categories[transaction.category];
  // Runs after the menu gives focus back to its button, so a sheet opened by the action can return focus there too.
  const afterMenu = useRef<(() => void) | null>(null);
  return (
    <li>
      <div className="flex items-center">
        <button
          type="button"
          onClick={() => onToggle(transaction.id)}
          aria-expanded={open}
          aria-controls={open ? detailsId : undefined}
          className="flex min-h-16 min-w-0 flex-1 items-center gap-3 rounded-2xl py-2 pl-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <CategoryIcon category={transaction.category} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate">{label}</span>
            {transaction.note && <span className="truncate text-sm text-muted-foreground">{transaction.note}</span>}
          </span>
          <TransactionAmount transaction={transaction} />
          <ChevronDown
            aria-hidden
            className={cn("size-5 shrink-0 text-muted-foreground transition-transform duration-200", open && "rotate-180")}
          />
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label={text.optionsFor(`${label} ${formatBaht(transaction.amountSatang)}`)}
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
            <DropdownMenuItem onSelect={() => (afterMenu.current = () => onEdit(transaction))}>
              <Pencil />
              {text.edit}
            </DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onSelect={() => (afterMenu.current = () => onDelete(transaction))}>
              <Trash2 />
              {text.delete}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={detailsId}
            className="overflow-hidden"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <TransactionDetails transaction={transaction} onViewSlip={() => onViewSlip(transaction)} />
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

type TransactionDayCardProps = TransactionActions & { day: TransactionDay; now: Date; openId: string | null };

/** All transactions of one day, with the day's net on the right. */
export function TransactionDayCard({ day, now, openId, ...actions }: TransactionDayCardProps) {
  return (
    <section>
      <SectionLabel end={day.netSatang !== 0 && <span>{formatBaht(day.netSatang, "always")}</span>}>
        {formatDayLabel(day.date, now)}
      </SectionLabel>
      <Card>
        <ul className="divide-y">
          {day.items.map((item) => (
            <TransactionRow key={item.id} transaction={item} open={openId === item.id} {...actions} />
          ))}
        </ul>
      </Card>
    </section>
  );
}
