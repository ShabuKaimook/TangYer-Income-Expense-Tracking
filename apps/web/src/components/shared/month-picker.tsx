import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { formatMonth, formatMonthName, toBuddhistYear } from "@/lib/date";
import { quick } from "@/lib/motion";
import { text } from "@/lib/text";
import { cn } from "@/lib/utils";

const yearOf = (month: string) => Number(month.slice(0, 4));

type MonthPickerProps = {
  /** `2026-12` */
  value: string;
  /** The newest month that can be picked. */
  max: string;
  onSelect: (month: string) => void;
};

/** One year at a time, with arrows to change the year. */
export const MonthPicker = ({ value, max, onSelect }: MonthPickerProps) => {
  // direction 0 means the year has not changed yet, so the first view does not move.
  const [{ year, direction }, setView] = useState({ year: yearOf(value), direction: 0 });
  const move = (by: 1 | -1) => setView((view) => ({ year: view.year + by, direction: by }));
  const months = Array.from({ length: 12 }, (_, index) => `${year}-${String(index + 1).padStart(2, "0")}`);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="icon" aria-label={text.previousYear} onClick={() => move(-1)}>
          <ChevronLeft />
        </Button>
        <p aria-live="polite" className="text-lg font-semibold">
          {toBuddhistYear(year)}
        </p>
        <Button variant="ghost" size="icon" aria-label={text.nextYear} onClick={() => move(1)} disabled={year >= yearOf(max)}>
          <ChevronRight />
        </Button>
      </div>
      <div className="overflow-x-clip">
        <motion.div
          key={year}
          initial={direction === 0 ? false : { opacity: 0, x: direction * 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={quick}
          className="grid grid-cols-4 gap-2"
        >
          {months.map((month) => (
            <button
              key={month}
              type="button"
              onClick={() => onSelect(month)}
              disabled={month > max}
              aria-pressed={month === value}
              aria-label={formatMonth(month)}
              className={cn(
                "h-12 rounded-xl text-base font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:text-muted-foreground disabled:opacity-50",
                month === value
                  ? "bg-primary text-primary-foreground focus-visible:ring-primary-foreground"
                  : "enabled:hover:bg-secondary",
              )}
            >
              {formatMonthName(month)}
            </button>
          ))}
        </motion.div>
      </div>
    </div>
  );
};
