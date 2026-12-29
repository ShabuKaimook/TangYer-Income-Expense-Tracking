import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const Card = ({ className, ...props }: ComponentProps<"div">) => {
  return <div className={cn("rounded-2xl bg-card text-card-foreground shadow-card", className)} {...props} />;
};

export const CardTitle = ({ className, ...props }: ComponentProps<"h2">) => {
  return <h2 className={cn("text-lg font-semibold", className)} {...props} />;
};
