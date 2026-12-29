import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Dialog } from "radix-ui";
import { type ReactNode, useRef } from "react";
import { Button } from "@/components/ui/button";
import { text } from "@/lib/text";

type SheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  /** Use "alertdialog" when the person must decide before going on. */
  role?: "dialog" | "alertdialog";
  footer?: ReactNode;
  children?: ReactNode;
};

/** A bottom sheet on phones and a centered modal from md up. */
export function Sheet({ open, onOpenChange, title, description, role = "dialog", footer, children }: SheetProps) {
  const mustDecide = role === "alertdialog";
  // The sheet has no trigger of its own, so it remembers where focus was.
  const openedFrom = useRef<HTMLElement | null>(null);
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount key="sheet">
            <Dialog.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-40 bg-foreground/45"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              />
            </Dialog.Overlay>
            <div className="pointer-events-none fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6">
              <Dialog.Content
                asChild
                forceMount
                role={role}
                {...(!description && { "aria-describedby": undefined })}
                onOpenAutoFocus={() => {
                  openedFrom.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
                }}
                onCloseAutoFocus={(event) => {
                  event.preventDefault();
                  openedFrom.current?.focus();
                }}
                onPointerDownOutside={(event) => mustDecide && event.preventDefault()}
              >
                <motion.div
                  className="pointer-events-auto flex max-h-10/12 w-full max-w-lg flex-col rounded-t-3xl bg-popover text-popover-foreground shadow-menu outline-none md:rounded-3xl"
                  initial={{ y: 64, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 64, opacity: 0 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                >
                  <div className="flex items-start justify-between gap-3 px-5 pt-5">
                    <div className="flex min-w-0 flex-col gap-1 pt-2">
                      <Dialog.Title className="text-lg font-semibold">{title}</Dialog.Title>
                      {description && (
                        <Dialog.Description className="text-base text-muted-foreground">{description}</Dialog.Description>
                      )}
                    </div>
                    {!mustDecide && (
                      <Dialog.Close asChild>
                        <Button variant="ghost" size="icon" aria-label={text.close}>
                          <X />
                        </Button>
                      </Dialog.Close>
                    )}
                  </div>
                  {children && <div className="min-h-0 overflow-y-auto px-5 pt-4 pb-1">{children}</div>}
                  <div className="pb-safe">
                    <div className="flex gap-3 px-5 pt-4 pb-6">{footer}</div>
                  </div>
                </motion.div>
              </Dialog.Content>
            </div>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
