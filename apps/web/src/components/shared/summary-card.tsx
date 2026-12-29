import type { ReactNode } from "react";

type SummaryCardProps = {
  label: string;
  /** The main number. Leave out when the card holds an input instead. */
  value?: string;
  action?: ReactNode;
  children?: ReactNode;
};

/** The green card at the top of a page. Use one per page. */
export const SummaryCard = ({ label, value, action, children }: SummaryCardProps) => {
  return (
    <section
      aria-label={label}
      className="relative isolate overflow-hidden rounded-2xl bg-primary p-4 text-primary-foreground sm:p-5"
    >
      <div className="absolute -top-24 -right-24 -z-10 size-48 rounded-full bg-foreground/10" />
      <div className="flex min-h-6 items-center justify-between gap-3">
        <p className="text-sm font-medium">{label}</p>
        {action}
      </div>
      {value && <p className="mt-0.5 text-3xl font-semibold">{value}</p>}
      {children && <div className="mt-3">{children}</div>}
    </section>
  );
};

/** Small dark label inside the summary card, such as "รับ +฿28,500". */
export const SummaryStat = ({ label, value }: { label: string; value: string }) => {
  return (
    <span className="inline-flex gap-1.5 rounded-lg bg-foreground/20 px-2.5 py-1 text-sm">
      {label}
      <b className="font-semibold">{value}</b>
    </span>
  );
};
