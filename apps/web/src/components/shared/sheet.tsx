import { X } from "lucide-react";
import { type ReactNode, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { useMediaQuery } from "@/hooks/use-media-query";
import { text } from "@/lib/text";

type SheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  /** Use "alertdialog" to confirm something. Closing it any other way means cancel. */
  role?: "dialog" | "alertdialog";
  footer?: ReactNode;
  children?: ReactNode;
};

const drawer = { Content: DrawerContent, Title: DrawerTitle, Description: DrawerDescription, Close: DrawerClose };
const dialog = { Content: DialogContent, Title: DialogTitle, Description: DialogDescription, Close: DialogClose };

/** A drawer on phones and a centered dialog from md up. */
export const Sheet = ({ open, onOpenChange, title, description, role = "dialog", footer, children }: SheetProps) => {
  const wide = useMediaQuery("(min-width: 48rem)");
  // The sheet has no trigger of its own, so it remembers where focus was.
  const openedFrom = useRef<HTMLElement | null>(null);

  const contentProps = {
    role,
    ...(!description && { "aria-describedby": undefined }),
    onOpenAutoFocus: () => {
      openedFrom.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    },
    onCloseAutoFocus: (event: Event) => {
      event.preventDefault();
      openedFrom.current?.focus();
    },
  };
  const { Content, Title, Description, Close } = wide ? dialog : drawer;

  const content = (
    <Content {...contentProps}>
      <div className="flex items-start justify-between gap-3 px-5 pt-3 md:pt-5">
        <div className="flex min-w-0 flex-col gap-1 pt-2">
          <Title className="text-lg font-semibold">{title}</Title>
          {description && <Description className="text-base text-muted-foreground">{description}</Description>}
        </div>
        {role === "dialog" && (
          <Close asChild>
            <Button variant="ghost" size="icon" aria-label={text.close}>
              <X />
            </Button>
          </Close>
        )}
      </div>
      {children && <div className="min-h-0 overflow-y-auto overscroll-contain px-5 pt-4 pb-1">{children}</div>}
      <div className="pb-safe">
        <div className="flex gap-3 px-5 pt-4 pb-6">{footer}</div>
      </div>
    </Content>
  );

  return wide ? (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {content}
    </Dialog>
  ) : (
    // autoFocus moves the keyboard into the drawer, like any dialog.
    <Drawer open={open} onOpenChange={onOpenChange} autoFocus>
      {content}
    </Drawer>
  );
};
