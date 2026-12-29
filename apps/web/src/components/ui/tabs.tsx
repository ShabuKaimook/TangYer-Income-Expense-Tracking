import { motion } from "motion/react";
import { Tabs as Radix } from "radix-ui";
import { type ComponentProps, createContext, use, useId } from "react";
import { cn } from "@/lib/utils";

const TabsContext = createContext<{ value: string; pillId: string } | null>(null);

type TabsProps = Omit<ComponentProps<typeof Radix.Root>, "value" | "defaultValue"> & { value: string };

export function Tabs({ value, className, ...props }: TabsProps) {
  const pillId = useId();
  return (
    <TabsContext value={{ value, pillId }}>
      <Radix.Root value={value} className={cn("flex flex-col gap-3", className)} {...props} />
    </TabsContext>
  );
}

export function TabsList({ className, ...props }: ComponentProps<typeof Radix.List>) {
  return <Radix.List className={cn("flex gap-1 rounded-2xl bg-card p-1 shadow-card", className)} {...props} />;
}

export function TabsTrigger({ value, className, children, ...props }: ComponentProps<typeof Radix.Trigger>) {
  const tabs = use(TabsContext);
  if (!tabs) throw new Error("TabsTrigger must be inside Tabs");
  return (
    <Radix.Trigger
      value={value}
      className={cn(
        "relative h-11 min-w-0 flex-1 rounded-xl px-3 text-base text-muted-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 data-[state=active]:font-semibold data-[state=active]:text-primary-foreground",
        className,
      )}
      {...props}
    >
      {tabs.value === value && (
        <motion.span
          layoutId={tabs.pillId}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="absolute inset-0 rounded-xl bg-primary"
        />
      )}
      <span className="relative">{children}</span>
    </Radix.Trigger>
  );
}

export function TabsContent({ className, ...props }: ComponentProps<typeof Radix.Content>) {
  return <Radix.Content className={cn("outline-none", className)} {...props} />;
}
