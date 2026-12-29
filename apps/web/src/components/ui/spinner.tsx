import { cn } from "@/lib/utils";

/** A full ring with one bright part. The square box turns around its own center, so the icon stays in place. */
export function Spinner({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("block size-5 shrink-0 origin-center animate-spin will-change-transform", className)}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="block size-full">
        <circle cx="12" cy="12" r="10" className="opacity-25" />
        <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
      </svg>
    </span>
  );
}
