import { useId } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { text } from "@/lib/text";
import type { TransactionType } from "@/lib/transactions";
import { cn } from "@/lib/utils";

type TypeFieldProps = {
  value: TransactionType | null;
  onValueChange: (type: TransactionType) => void;
  hint?: string;
  error?: string;
};

export const TypeField = ({ value, onValueChange, hint, error }: TypeFieldProps) => {
  const messageId = useId();
  const message = error ?? hint;
  return (
    <div className="flex flex-col gap-3">
      {/* Manual, so moving focus here never picks a type by itself. */}
      <Tabs value={value ?? ""} onValueChange={(type) => onValueChange(type as TransactionType)} activationMode="manual">
        <TabsList aria-label={text.transactionForm.type} aria-describedby={message ? messageId : undefined}>
          <TabsTrigger value="expense" data-field="type">
            {text.expense}
          </TabsTrigger>
          <TabsTrigger value="income">{text.income}</TabsTrigger>
          <TabsTrigger value="transfer">{text.transfer}</TabsTrigger>
        </TabsList>
      </Tabs>
      {message && (
        <p
          id={messageId}
          role={error ? "alert" : undefined}
          className={cn("text-sm", error ? "text-destructive" : "font-medium text-warning")}
        >
          {message}
        </p>
      )}
    </div>
  );
};
