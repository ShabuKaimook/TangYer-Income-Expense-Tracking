// Based on shadcn/ui dialog (new-york-v4), animated with Motion.
import { AnimatePresence, motion } from "motion/react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { type ComponentProps, createContext, use } from "react";
import { quick } from "@/lib/motion";
import { cn } from "@/lib/utils";

const OpenContext = createContext(false);

type DialogProps = ComponentProps<typeof DialogPrimitive.Root> & { open: boolean };

const Dialog = ({ open, ...props }: DialogProps) => {
  return (
    <OpenContext value={open}>
      <DialogPrimitive.Root data-slot="dialog" open={open} {...props} />
    </OpenContext>
  );
};

const DialogContent = ({ className, children, ...props }: ComponentProps<typeof DialogPrimitive.Content>) => {
  const open = use(OpenContext);
  return (
    <AnimatePresence>
      {open && (
        <DialogPrimitive.Portal key="dialog" forceMount>
          <DialogPrimitive.Overlay asChild forceMount>
            <motion.div
              className="fixed inset-0 z-50 bg-foreground/45"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={quick}
            />
          </DialogPrimitive.Overlay>
          <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-6">
            <DialogPrimitive.Content data-slot="dialog-content" asChild forceMount {...props}>
              <motion.div
                className={cn(
                  "pointer-events-auto flex max-h-full w-full max-w-lg flex-col rounded-3xl bg-popover text-popover-foreground shadow-menu outline-none",
                  className,
                )}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 24 }}
                transition={quick}
              >
                {children}
              </motion.div>
            </DialogPrimitive.Content>
          </div>
        </DialogPrimitive.Portal>
      )}
    </AnimatePresence>
  );
};

const DialogClose = DialogPrimitive.Close;
const DialogTitle = DialogPrimitive.Title;
const DialogDescription = DialogPrimitive.Description;

export { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle };
