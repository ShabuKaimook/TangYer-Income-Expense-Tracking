// Based on shadcn/ui tabs (new-york-v4), with a sliding pill and sliding content.
import { motion } from "motion/react";
import { Tabs as TabsPrimitive } from "radix-ui";
import { type ComponentProps, createContext, use, useId, useRef, useState } from "react";
import { quick } from "@/lib/motion";
import { cn } from "@/lib/utils";

type TabsState = { value: string; pillId: string; direction: -1 | 0 | 1 };
const TabsContext = createContext<TabsState | null>(null);

const useTabs = () => {
  const tabs = use(TabsContext);
  if (!tabs) throw new Error("This must be inside Tabs");
  return tabs;
};

type TabsProps = Omit<ComponentProps<typeof TabsPrimitive.Root>, "value" | "defaultValue" | "onValueChange"> & {
  value: string;
  onValueChange: (value: string) => void;
};

const Tabs = ({ value, onValueChange, className, ...props }: TabsProps) => {
  const pillId = useId();
  const root = useRef<HTMLDivElement>(null);
  const [direction, setDirection] = useState<TabsState["direction"]>(0);

  const change = (next: string) => {
    const order = [...(root.current?.querySelectorAll('[data-slot="tabs-trigger"]') ?? [])].map((tab) =>
      tab.getAttribute("data-value"),
    );
    setDirection(order.indexOf(next) > order.indexOf(value) ? 1 : -1);
    onValueChange(next);
  };

  return (
    <TabsContext value={{ value, pillId, direction }}>
      <TabsPrimitive.Root
        ref={root}
        data-slot="tabs"
        value={value}
        onValueChange={change}
        className={cn("flex flex-col gap-4", className)}
        {...props}
      />
    </TabsContext>
  );
};

const TabsList = ({ className, ...props }: ComponentProps<typeof TabsPrimitive.List>) => {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn("isolate flex gap-1 rounded-2xl bg-card p-1 shadow-card", className)}
      {...props}
    />
  );
};

const TabsTrigger = ({ value, className, children, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) => {
  const tabs = useTabs();
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      data-value={value}
      value={value}
      className={cn(
        "relative inline-flex h-11 min-w-0 flex-1 items-center justify-center rounded-xl px-3 text-base font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:text-primary-foreground",
        className,
      )}
      {...props}
    >
      {/* The pill and the label always have their own layers. If Safari adds them only for the slide, the text jumps 1px. */}
      {tabs.value === value && (
        <motion.span layoutId={tabs.pillId} transition={quick} className="absolute inset-0 z-10 rounded-xl bg-primary will-change-transform" />
      )}
      <span className="relative z-20 will-change-transform">{children}</span>
    </TabsPrimitive.Trigger>
  );
};

const TabsContent = ({ className, children, ...props }: ComponentProps<typeof TabsPrimitive.Content>) => {
  const { direction } = useTabs();
  return (
    <TabsPrimitive.Content data-slot="tabs-content" className={cn("outline-none", className)} {...props}>
      <motion.div
        // 0 means the tab has not changed yet, so the first screen does not move.
        initial={direction === 0 ? false : { opacity: 0, x: direction * 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={quick}
      >
        {children}
      </motion.div>
    </TabsPrimitive.Content>
  );
};

export { Tabs, TabsContent, TabsList, TabsTrigger };
