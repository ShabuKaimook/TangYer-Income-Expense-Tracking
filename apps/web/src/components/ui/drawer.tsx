// Based on shadcn/ui drawer (new-york-v4), bottom only. Vaul slides it up and down and lets a person drag it closed.
import type { ComponentProps } from "react";
import { Drawer as DrawerPrimitive } from "vaul";
import { cn } from "@/lib/utils";

const Drawer = (props: ComponentProps<typeof DrawerPrimitive.Root>) => {
  return <DrawerPrimitive.Root data-slot="drawer" {...props} />;
};

const DrawerContent = ({ className, children, ...props }: ComponentProps<typeof DrawerPrimitive.Content>) => {
  return (
    <DrawerPrimitive.Portal>
      <DrawerPrimitive.Overlay
        data-slot="drawer-overlay"
        className="fixed inset-0 z-50 bg-foreground/45 motion-reduce:animate-none!"
      />
      <DrawerPrimitive.Content
        data-slot="drawer-content"
        className={cn(
          "fixed inset-x-0 bottom-0 z-50 flex max-h-11/12 flex-col rounded-t-3xl bg-popover text-popover-foreground outline-none motion-reduce:animate-none!",
          className,
        )}
        {...props}
      >
        <div aria-hidden className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-input/40" />
        {children}
      </DrawerPrimitive.Content>
    </DrawerPrimitive.Portal>
  );
};

const DrawerClose = DrawerPrimitive.Close;
const DrawerTitle = DrawerPrimitive.Title;
const DrawerDescription = DrawerPrimitive.Description;

export { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle };
