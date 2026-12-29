import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center gap-1 rounded-full font-medium whitespace-nowrap", {
  variants: {
    variant: {
      neutral: "bg-muted text-muted-foreground",
      success: "bg-header text-primary-hover",
      warning: "bg-warning-soft text-warning",
      error: "bg-destructive-soft text-destructive",
    },
    size: { xs: "px-2 py-0.5 text-xs", sm: "px-3 py-1 text-sm" },
  },
  defaultVariants: { variant: "neutral", size: "sm" },
});

export const Badge = ({
  className,
  variant,
  size,
  ...props
}: ComponentProps<"span"> & VariantProps<typeof badgeVariants>) => {
  return <span className={cn(badgeVariants({ variant, size }), className)} {...props} />;
};
