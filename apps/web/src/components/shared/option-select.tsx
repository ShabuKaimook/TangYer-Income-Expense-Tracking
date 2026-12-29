import type { ComponentProps } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export type Option<Value extends string = string> = { value: Value; label: string };

type OptionSelectProps<Value extends string> = Omit<
  ComponentProps<typeof SelectTrigger>,
  "value" | "defaultValue" | "onChange" | "children"
> & {
  options: readonly Option<Value>[];
  value: Value | undefined;
  onValueChange: (value: Value) => void;
  placeholder?: string;
};

/** The shadcn Select for a plain list of options. Works inside Field. */
export const OptionSelect = <Value extends string>({
  options,
  value,
  onValueChange,
  placeholder,
  disabled,
  ...props
}: OptionSelectProps<Value>) => {
  return (
    <Select value={value ?? ""} onValueChange={(next) => onValueChange(next as Value)} disabled={disabled}>
      <SelectTrigger {...props}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
