import { type ComponentProps, useState } from "react";
import { Input } from "@/components/ui/input";
import { formatBahtInput, parseBahtInput } from "@/lib/money";
import { cn } from "@/lib/utils";

const sizes = { sm: "h-11 px-3 text-right text-base", md: "h-12 text-base", lg: "h-16 text-3xl" } as const;

type MoneyInputProps = Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "size" | "type"> & {
  valueSatang: number | null;
  onValueChange: (satang: number | null) => void;
  size?: keyof typeof sizes;
};

/** Shows baht, stores satang. Adds commas when the person leaves the field. */
export const MoneyInput = ({ valueSatang, onValueChange, size = "md", className, onBlur, ...props }: MoneyInputProps) => {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <Input
      inputMode="decimal"
      autoComplete="off"
      placeholder="0"
      className={cn("font-semibold", sizes[size], className)}
      value={draft ?? formatBahtInput(valueSatang)}
      onChange={(event) => {
        setDraft(event.target.value.replace(/[^\d.,]/g, ""));
        onValueChange(parseBahtInput(event.target.value));
      }}
      onBlur={(event) => {
        setDraft(null);
        onBlur?.(event);
      }}
      {...props}
    />
  );
};
