import { cva, type VariantProps } from "class-variance-authority";
import { DropdownMenu as Radix } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const DropdownMenu = Radix.Root;
export const DropdownMenuTrigger = Radix.Trigger;

export function DropdownMenuContent({ className, ...props }: ComponentProps<typeof Radix.Content>) {
  return (
    <Radix.Portal>
      <Radix.Content
        align="end"
        sideOffset={4}
        collisionPadding={16}
        className={cn(
          "z-50 min-w-44 rounded-2xl bg-popover p-1.5 text-popover-foreground shadow-menu data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none",
          className,
        )}
        {...props}
      />
    </Radix.Portal>
  );
}

const itemVariants = cva(
  "flex h-11 items-center gap-3 rounded-xl px-3 text-base outline-none select-none [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "data-highlighted:bg-secondary",
        destructive: "text-destructive data-highlighted:bg-destructive-soft",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export function DropdownMenuItem({
  className,
  variant,
  ...props
}: ComponentProps<typeof Radix.Item> & VariantProps<typeof itemVariants>) {
  return <Radix.Item className={cn(itemVariants({ variant }), className)} {...props} />;
}
