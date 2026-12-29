import { cva, type VariantProps } from "class-variance-authority";
import { motion } from "motion/react";
import { Progress as Radix } from "radix-ui";
import { cn } from "@/lib/utils";

const trackVariants = cva("overflow-hidden rounded-full", {
  variants: {
    size: { sm: "h-1.5", md: "h-2.5" },
    surface: { card: "bg-muted", hero: "bg-hero-track" },
  },
  defaultVariants: { size: "sm", surface: "card" },
});

const fill = {
  card: { income: "bg-income", expense: "bg-expense", over: "bg-destructive" },
  hero: { income: "bg-hero-income", expense: "bg-hero-expense", over: "bg-hero-error" },
} as const;

type ProgressProps = VariantProps<typeof trackVariants> & {
  /** 0 to 100. Anything outside is clamped. */
  value: number;
  label: string;
  tone?: keyof (typeof fill)["card"];
  className?: string;
};

export function Progress({ value, label, tone = "income", size, surface, className }: ProgressProps) {
  const percent = Math.min(100, Math.max(0, value));
  return (
    <Radix.Root value={percent} aria-label={label} className={cn(trackVariants({ size, surface }), className)}>
      <Radix.Indicator asChild>
        <motion.div
          className={cn("h-full rounded-full", fill[surface ?? "card"][tone])}
          initial={false}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.25, ease: "easeOut" }}
        />
      </Radix.Indicator>
    </Radix.Root>
  );
}
