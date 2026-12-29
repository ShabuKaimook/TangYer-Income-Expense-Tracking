import { cva, type VariantProps } from "class-variance-authority";
import { useReducedMotion } from "motion/react";
import { Progress as ProgressPrimitive } from "radix-ui";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { cn } from "@/lib/utils";

const trackVariants = cva("overflow-hidden rounded-full", {
  variants: {
    size: { sm: "h-1.5", md: "h-2.5" },
    surface: { card: "bg-muted", hero: "bg-hero-track" },
  },
  defaultVariants: { size: "sm", surface: "card" },
});

const fill = {
  card: { income: "var(--color-income)", expense: "var(--color-expense)", over: "var(--color-destructive)" },
  hero: {
    income: "var(--color-hero-income)",
    expense: "var(--color-hero-expense)",
    over: "var(--color-hero-error)",
  },
} as const;

type ProgressProps = VariantProps<typeof trackVariants> & {
  /** 0 to 100. Anything outside is clamped. */
  value: number;
  label: string;
  tone?: keyof (typeof fill)["card"];
  className?: string;
};

/** Recharts draws the bar. Radix gives it the progress role for screen readers. */
export const Progress = ({ value, label, tone = "income", size, surface, className }: ProgressProps) => {
  const percent = Math.min(100, Math.max(0, value));
  const reduced = useReducedMotion();
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={percent}
      aria-label={label}
      className={cn(trackVariants({ size, surface }), className)}
    >
      <ResponsiveContainer>
        <BarChart
          layout="vertical"
          data={[{ percent }]}
          margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
          barCategoryGap={0}
          accessibilityLayer={false}
        >
          <XAxis type="number" domain={[0, 100]} hide />
          <YAxis type="category" hide />
          <Bar
            dataKey="percent"
            fill={fill[surface ?? "card"][tone]}
            radius={99}
            isAnimationActive={!reduced}
            animationDuration={400}
            animationEasing="ease-out"
          />
        </BarChart>
      </ResponsiveContainer>
    </ProgressPrimitive.Root>
  );
};
