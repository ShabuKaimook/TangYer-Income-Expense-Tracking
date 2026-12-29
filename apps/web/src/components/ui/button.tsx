import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

/** Every size is at least 44px tall, so it is easy to tap. */
export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-xl font-semibold whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground aria-disabled:cursor-not-allowed aria-disabled:bg-muted aria-disabled:text-muted-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-hover",
        outline: "border border-input bg-card text-foreground hover:bg-secondary",
        secondary: "bg-secondary text-secondary-foreground hover:bg-muted",
        ghost: "text-foreground hover:bg-secondary disabled:bg-transparent",
        destructive: "bg-destructive text-primary-foreground hover:bg-destructive/90",
      },
      size: {
        sm: "h-11 px-4 text-sm [&_svg]:size-4",
        md: "h-12 px-5 text-base [&_svg]:size-5",
        lg: "h-14 px-6 text-base [&_svg]:size-5",
        icon: "size-11 [&_svg]:size-5",
      },
      block: { true: "w-full", false: "" },
    },
    defaultVariants: { variant: "primary", size: "md", block: false },
  },
);

type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /** Style a link as a button: `<Button asChild><Link … /></Button>` */
    asChild?: boolean;
    /** Ignores taps but keeps focus, so keyboard users stay in place. */
    loading?: boolean;
  };

export const Button = ({
  className,
  variant,
  size,
  block,
  asChild = false,
  loading = false,
  disabled,
  type = "button",
  onClick,
  children,
  ...props
}: ButtonProps) => {
  const classes = cn(buttonVariants({ variant, size, block }), className);
  if (asChild) {
    return (
      <Slot.Root className={classes} onClick={onClick} {...props}>
        {children}
      </Slot.Root>
    );
  }
  return (
    <button type={type} className={classes} disabled={disabled}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      // Also stops the form from being sent again, by a tap or by Enter.
      onClick={loading ? (event) => event.preventDefault() : onClick}
      {...props}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
};
