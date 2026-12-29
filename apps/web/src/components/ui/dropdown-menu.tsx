// Based on shadcn/ui dropdown-menu (new-york-v4). Motion slides the menu down and back.
import { cva, type VariantProps } from "class-variance-authority";
import { AnimatePresence, motion } from "motion/react";
import { DropdownMenu as DropdownMenuPrimitive } from "radix-ui";
import { type ComponentProps, createContext, use, useState } from "react";
import { quick } from "@/lib/motion";
import { cn } from "@/lib/utils";

const OpenContext = createContext(false);

type DropdownMenuProps = Omit<ComponentProps<typeof DropdownMenuPrimitive.Root>, "open" | "defaultOpen" | "onOpenChange">;

const DropdownMenu = (props: DropdownMenuProps) => {
  const [open, setOpen] = useState(false);
  return (
    <OpenContext value={open}>
      <DropdownMenuPrimitive.Root data-slot="dropdown-menu" open={open} onOpenChange={setOpen} {...props} />
    </OpenContext>
  );
};

const DropdownMenuTrigger = (props: ComponentProps<typeof DropdownMenuPrimitive.Trigger>) => {
  return <DropdownMenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />;
};

const DropdownMenuContent = ({ className, children, ...props }: ComponentProps<typeof DropdownMenuPrimitive.Content>) => {
  const open = use(OpenContext);
  return (
    <AnimatePresence>
      {open && (
        <DropdownMenuPrimitive.Portal key="menu" forceMount>
          <DropdownMenuPrimitive.Content
            data-slot="dropdown-menu-content"
            align="end"
            sideOffset={4}
            collisionPadding={16}
            forceMount
            asChild
            {...props}
          >
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ ...quick, duration: 0.15 }}
              className={cn(
                "z-50 min-w-44 rounded-2xl bg-popover p-1.5 text-popover-foreground shadow-menu outline-none",
                className,
              )}
            >
              {children}
            </motion.div>
          </DropdownMenuPrimitive.Content>
        </DropdownMenuPrimitive.Portal>
      )}
    </AnimatePresence>
  );
};

const itemVariants = cva(
  "flex h-11 items-center gap-3 rounded-xl px-3 text-base outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "data-highlighted:bg-accent",
        destructive: "text-destructive data-highlighted:bg-destructive-soft",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

const DropdownMenuItem = ({
  className,
  variant,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Item> & VariantProps<typeof itemVariants>) => {
  return (
    <DropdownMenuPrimitive.Item
      data-slot="dropdown-menu-item"
      className={cn(itemVariants({ variant }), className)}
      {...props}
    />
  );
};

export { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger };
