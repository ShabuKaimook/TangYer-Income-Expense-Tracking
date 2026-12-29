import { useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Page, PageHeader } from "@/components/shared/page";
import { DeleteSheet } from "@/features/transactions/delete-sheet";
import { FilterBar } from "@/features/transactions/filter-bar";
import { cleanSearch, isNarrowed, type TransactionSearch, toFilters } from "@/features/transactions/filters";
import { MonthSummary } from "@/features/transactions/month-summary";
import { ReviewBadge } from "@/features/transactions/review-badge";
import { SlipSheet } from "@/features/transactions/slip-sheet";
import { TransactionFeed } from "@/features/transactions/transaction-feed";
import { monthKey } from "@/lib/date";
import { text } from "@/lib/text";
import type { Transaction } from "@/lib/transactions";

export function TransactionsPage({ search }: { search: TransactionSearch }) {
  const navigate = useNavigate();
  const list = useRef<HTMLElement>(null);
  const [target, setTarget] = useState<Transaction | null>(null);
  const [sheet, setSheet] = useState<"delete" | "slip" | null>(null);

  const now = new Date();
  const currentMonth = monthKey(now);
  const filters = toFilters(search, currentMonth);

  const change = (next: Partial<TransactionSearch>) =>
    navigate({ to: "/", search: cleanSearch({ ...search, ...next }, currentMonth), replace: true });
  const show = (kind: "delete" | "slip") => (transaction: Transaction) => {
    setTarget(transaction);
    setSheet(kind);
  };

  return (
    <Page band="lg">
      <PageHeader title={text.transactionsPage.title} action={<ReviewBadge />} />
      <div className="flex flex-col gap-4 xl:grid xl:grid-cols-5 xl:items-start xl:gap-6">
        <div className="flex flex-col gap-4 xl:sticky xl:top-8 xl:col-span-2">
          <MonthSummary month={filters.month ?? currentMonth} />
          <FilterBar search={search} currentMonth={currentMonth} now={now} onChange={change} />
        </div>
        <section ref={list} tabIndex={-1} aria-label={text.transactionsPage.list} className="mt-3 min-w-0 outline-none xl:col-span-3 xl:mt-0">
          <TransactionFeed
            key={JSON.stringify(filters)}
            filters={filters}
            now={now}
            narrowed={isNarrowed(search)}
            onClearFilters={() => change({ categories: undefined, min: undefined, max: undefined })}
            onEdit={({ id }) => navigate({ to: "/transactions/$id", params: { id } })}
            onDelete={show("delete")}
            onViewSlip={show("slip")}
          />
        </section>
      </div>
      <DeleteSheet
        open={sheet === "delete"}
        onOpenChange={(open) => !open && setSheet(null)}
        transaction={target}
        onDeleted={() => list.current?.focus({ preventScroll: true })}
      />
      <SlipSheet open={sheet === "slip"} onOpenChange={(open) => !open && setSheet(null)} transaction={target} />
    </Page>
  );
}
