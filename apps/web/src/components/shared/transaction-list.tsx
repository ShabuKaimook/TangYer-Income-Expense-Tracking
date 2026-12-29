import { Ellipsis, Pencil, ReceiptText, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef } from "react";
import { CategoryIcon } from "@/components/shared/category-icon";
import { SectionLabel } from "@/components/shared/page";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatDate, formatDateTime, formatDayLabel } from "@/lib/date";
import { formatBaht } from "@/lib/money";
import { useCollapse } from "@/lib/motion";
import { text } from "@/lib/text";
import { groupByDay, lookOf, signedAmount, type Transaction } from "@/lib/transactions";
import { cn } from "@/lib/utils";

const amountColor = { income: "text-primary", expense: "text-foreground", transfer: "text-muted-foreground" } as const;

/** Color is never the only sign: income has +, expense has -, transfer has neither. */
export const TransactionAmount = ({ transaction }: { transaction: Pick<Transaction, "type" | "amountSatang"> }) => {
  const { type, amountSatang } = transaction;
  return (
    <b className={cn("shrink-0 font-semibold", amountColor[type])}>
      {type === "transfer" ? formatBaht(amountSatang) : formatBaht(signedAmount(transaction), "always")}
    </b>
  );
};

const SlipThumbnail = ({ url, onClick }: { url: string | null; onClick: () => void }) => {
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
};

const TransactionDetails = ({ transaction, onViewSlip }: { transaction: Transaction; onViewSlip: () => void }) => {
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
};

type TransactionActions = {
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
  onViewSlip: (transaction: Transaction) => void;
};

const TransactionMenu = ({ transaction, onEdit, onDelete }: Omit<TransactionActions, "onViewSlip"> & { transaction: Transaction }) => {
  // Runs after the menu gives focus back to its button, so a sheet opened by the action can return focus there too.
  const afterMenu = useRef<(() => void) | null>(null);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={text.optionsFor(`${lookOf(transaction).name} ${formatBaht(transaction.amountSatang)}`)}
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
  );
};

const TransactionRow = ({ transaction, onViewSlip, ...actions }: TransactionActions & { transaction: Transaction }) => {
  const look = lookOf(transaction);
  return (
    <AccordionItem value={transaction.id}>
      <div className="flex items-center">
        <AccordionTrigger className="min-h-16 py-2 pl-3">
          <CategoryIcon look={look} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate">{look.name}</span>
            {transaction.note && <span className="truncate text-sm text-muted-foreground">{transaction.note}</span>}
          </span>
          <TransactionAmount transaction={transaction} />
        </AccordionTrigger>
        <TransactionMenu transaction={transaction} {...actions} />
      </div>
      <AccordionContent>
        <TransactionDetails transaction={transaction} onViewSlip={() => onViewSlip(transaction)} />
      </AccordionContent>
    </AccordionItem>
  );
};

type TransactionListProps = TransactionActions & {
  /** Net of each whole day, by `2026-12-29`. From the API, because a day can be only partly loaded. */
  dayNets: Readonly<Record<string, number>>;
  transactions: Transaction[];
  now: Date;
  defaultOpenId?: string;
};

/** Grouped by day. Rows slide open, new ones slide in, and deleted ones close up. */
export const TransactionList = ({ transactions, dayNets, now, defaultOpenId, ...actions }: TransactionListProps) => {
  const collapse = useCollapse();
  return (
    <Accordion defaultValue={defaultOpenId}>
      <AnimatePresence initial={false}>
        {groupByDay(transactions).map((day) => (
          <motion.section key={day.key} {...collapse}>
            <div className="pb-4">
              <SectionLabel end={!!dayNets[day.key] && <span>{formatBaht(dayNets[day.key] ?? 0, "always")}</span>}>
                {formatDayLabel(day.date, now)}
              </SectionLabel>
              <Card>
                <ul className="divide-y">
                  <AnimatePresence initial={false}>
                    {day.items.map((item) => (
                      <motion.li key={item.id} {...collapse}>
                        <TransactionRow transaction={item} {...actions} />
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              </Card>
            </div>
          </motion.section>
        ))}
      </AnimatePresence>
    </Accordion>
  );
};
