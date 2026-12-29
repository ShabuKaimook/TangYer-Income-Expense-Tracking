import { cn } from "@/lib/utils";

/**
 * A still ring with a bright part that runs around it.
 * Nothing is rotated: iPhone Safari draws a small rotating box off center, which made the icon wobble.
 * It has its own layer, so each frame repaints only this icon and not the whole page.
 */
export function Spinner({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      className={cn("size-5 shrink-0 will-change-transform", className)}
    >
      <circle cx="12" cy="12" r="10" className="opacity-25" />
      <circle cx="12" cy="12" r="10" pathLength="100" strokeDasharray="25 75" strokeLinecap="round" className="animate-ring" />
    </svg>
  );
}
