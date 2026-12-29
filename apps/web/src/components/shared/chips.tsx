import { ChevronDown } from "lucide-react";
import { motion } from "motion/react";
import { ToggleGroup } from "radix-ui";
import { useId } from "react";
import type { Option } from "@/components/shared/option-select";
import { quick } from "@/lib/motion";
import { cn } from "@/lib/utils";

const chip =
  "inline-flex h-11 min-w-0 items-center justify-center gap-1.5 rounded-xl px-3.5 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";
const on = "data-[state=on]:bg-primary data-[state=on]:text-primary-foreground";

type SingleProps<Value extends string> = {
  label: string;
  options: readonly Option<Value>[];
  value: Value;
  onValueChange: (value: Value) => void;
};

/** Pick exactly one, such as the period. Fills the row. */
export const ChoiceChips = <Value extends string>({ label, options, value, onValueChange }: SingleProps<Value>) => {
  const pillId = useId();
  return (
    <ToggleGroup.Root
      type="single"
      aria-label={label}
      value={value}
      // Radix sends "" when the selected chip is tapped again. One must stay selected.
      onValueChange={(next) => next && onValueChange(next as Value)}
      // Keeps the layers below inside this group: chip, then sliding pill, then labels.
      className="isolate flex gap-2"
    >
      {options.map((option) => (
        <ToggleGroup.Item
          key={option.value}
          value={option.value}
          className={cn(chip, "relative flex-1 bg-card px-1 shadow-card data-[state=on]:text-primary-foreground")}
        >
          {option.value === value && (
            <motion.span layoutId={pillId} transition={quick} className="absolute inset-0 z-10 rounded-xl bg-primary will-change-transform" />
          )}
          <span className="relative z-20 will-change-transform">{option.label}</span>
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
};

type MultiProps<Value extends string> = {
  label: string;
  options: readonly Option<Value>[];
  value: Value[];
  onValueChange: (value: Value[]) => void;
};

/** Pick any number, such as category filters. Wraps to more lines. */
export const MultiChips = <Value extends string>({ label, options, value, onValueChange }: MultiProps<Value>) => {
  return (
    <ToggleGroup.Root
      type="multiple"
      aria-label={label}
      value={value}
      onValueChange={(next) => onValueChange(next as Value[])}
      className="flex flex-wrap gap-2"
    >
      {options.map((option) => (
        <ToggleGroup.Item key={option.value} value={option.value} className={cn(chip, on, "bg-secondary")}>
          {option.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
};

/** Opens a filter sheet. Turns green while the filter is in use. */
export const FilterButton = ({ label, active = false, onClick }: { label: string; active?: boolean; onClick: () => void }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      data-state={active ? "on" : "off"}
      className={cn(chip, on, "flex-1 justify-between bg-card shadow-card")}
    >
      <span className="truncate">{label}</span>
      <ChevronDown className="size-4 shrink-0" aria-hidden />
    </button>
  );
};
