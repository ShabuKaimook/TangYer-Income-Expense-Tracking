import { Slot } from "radix-ui";
import { type ReactNode, useId } from "react";
import { cn } from "@/lib/utils";

type FieldProps = {
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  /** One control. It receives the id and the error state. */
  children: ReactNode;
};

export const Field = ({ label, hint, error, className, children }: FieldProps) => {
  const id = useId();
  const message = error ?? hint;
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <Slot.Root id={id} aria-invalid={error ? true : undefined} aria-describedby={message ? `${id}-message` : undefined}>
        {children}
      </Slot.Root>
      {message && (
        <p
          id={`${id}-message`}
          role={error ? "alert" : undefined}
          className={cn("text-sm", error ? "text-destructive" : "text-muted-foreground")}
        >
          {message}
        </p>
      )}
    </div>
  );
};
