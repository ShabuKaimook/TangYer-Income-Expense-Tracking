import { ChevronRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type SettingsRowProps = {
  icon: LucideIcon;
  label: string;
  detail?: string;
  destructive?: boolean;
  onClick: () => void;
};

/** Put rows inside `<Card className="divide-y overflow-hidden">`. */
export const SettingsRow = ({ icon: Icon, label, detail, destructive = false, onClick }: SettingsRowProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex min-h-16 w-full items-center gap-3 px-4 py-2 text-left transition-colors outline-none hover:bg-secondary focus-visible:bg-secondary",
        destructive && "text-destructive",
      )}
    >
      <Icon aria-hidden className={cn("size-5 shrink-0", !destructive && "text-primary")} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate">{label}</span>
        {detail && <span className="truncate text-sm text-muted-foreground">{detail}</span>}
      </span>
      {!destructive && <ChevronRight aria-hidden className="size-5 shrink-0 text-muted-foreground" />}
    </button>
  );
};
