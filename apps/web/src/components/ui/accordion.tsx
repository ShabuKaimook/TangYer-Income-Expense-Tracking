// Based on shadcn/ui accordion (new-york-v4). Motion opens and closes the content.
import { ChevronDownIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Accordion as AccordionPrimitive } from "radix-ui";
import { type ComponentProps, createContext, use, useState } from "react";
import { useCollapse } from "@/lib/motion";
import { cn } from "@/lib/utils";

const OpenItemContext = createContext("");
const ItemContext = createContext("");

type AccordionProps = Omit<
  ComponentProps<typeof AccordionPrimitive.Root>,
  "type" | "value" | "defaultValue" | "onValueChange" | "collapsible"
> & { defaultValue?: string };

/** One item open at a time. Tapping the open item closes it. */
const Accordion = ({ defaultValue = "", ...props }: AccordionProps) => {
  const [value, setValue] = useState(defaultValue);
  return (
    <OpenItemContext value={value}>
      <AccordionPrimitive.Root
        data-slot="accordion"
        {...props}
        type="single"
        collapsible
        value={value}
        onValueChange={setValue}
      />
    </OpenItemContext>
  );
};

const AccordionItem = ({ value, ...props }: ComponentProps<typeof AccordionPrimitive.Item>) => {
  return (
    <ItemContext value={value}>
      <AccordionPrimitive.Item data-slot="accordion-item" value={value} {...props} />
    </ItemContext>
  );
};

const AccordionTrigger = ({ className, children, ...props }: ComponentProps<typeof AccordionPrimitive.Trigger>) => {
  return (
    <AccordionPrimitive.Header className="flex min-w-0 flex-1">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "flex min-w-0 flex-1 items-center gap-3 rounded-2xl text-left outline-none focus-visible:ring-2 focus-visible:ring-ring [&[data-state=open]>svg]:rotate-180",
          className,
        )}
        {...props}
      >
        {children}
        <ChevronDownIcon
          aria-hidden
          className="pointer-events-none size-5 shrink-0 text-muted-foreground transition-transform duration-250 ease-in-out motion-reduce:transition-none"
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
};

const AccordionContent = ({ className, children, ...props }: ComponentProps<typeof AccordionPrimitive.Content>) => {
  const open = use(OpenItemContext) === use(ItemContext);
  // No fade: the content stays solid and is uncovered as the rows below move.
  const { transition } = useCollapse();
  return (
    <AnimatePresence initial={false}>
      {open && (
        <AccordionPrimitive.Content key="content" data-slot="accordion-content" forceMount asChild {...props}>
          <motion.div
            className="overflow-hidden"
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            transition={transition}
          >
            <div className={className}>{children}</div>
          </motion.div>
        </AccordionPrimitive.Content>
      )}
    </AnimatePresence>
  );
};

export { Accordion, AccordionContent, AccordionItem, AccordionTrigger };
