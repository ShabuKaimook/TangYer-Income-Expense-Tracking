import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Shared by every text control. Text is never under 16px, so iPhone does not zoom in. */
export const controlClass =
  "w-full min-w-0 rounded-xl border border-input bg-card px-4 text-base text-foreground outline-none transition-shadow placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground aria-invalid:border-destructive aria-invalid:ring-destructive/20";

export const Input = ({ className, ...props }: ComponentProps<"input">) => {
  return <input className={cn(controlClass, "h-12", className)} {...props} />;
};

export const Textarea = ({ className, rows = 3, ...props }: ComponentProps<"textarea">) => {
  return <textarea rows={rows} className={cn(controlClass, "resize-none py-3", className)} {...props} />;
};
